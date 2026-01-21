/**
 * Webhook do Asaas para processar notificações de pagamento
 * URL: https://www.jardinei.com/api/webhook-asaas
 */

import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Configuração do Facebook CAPI
const CAPI_URL = "https://cap.jardinei.com/api/events";
const PIXEL_ID = "888149620416465";

// Função para hash SHA256 (Meta exige dados hasheados)
function hashSHA256(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    return crypto.createHash('sha256').update(value.toLowerCase().trim()).digest('hex');
  } catch {
    return '';
  }
}

// Gerar event_id único para deduplicação Pixel/CAPI
function generateEventId(prefix = 'purchase') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Enviar evento Purchase para Facebook CAPI
async function sendPurchaseToFacebook(userData, paymentData) {
  try {
    const eventId = generateEventId('purchase_asaas');

    // Hashear dados PII
    const hashedEmail = hashSHA256(userData.email);
    const hashedPhone = hashSHA256(userData.phone?.replace(/\D/g, '') || '');

    // Extrair primeiro e último nome
    const nameParts = (userData.full_name || '').trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const hashedFirstName = hashSHA256(firstName);
    const hashedLastName = hashSHA256(lastName);

    // Preparar user_data
    const capiUserData = {
      external_id: hashSHA256(userData.user_id),
      ...(hashedEmail && { em: hashedEmail }),
      ...(hashedPhone && { ph: hashedPhone }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
      country: hashSHA256('br'), // Brasil
    };

    // Preparar custom_data
    const customData = {
      value: paymentData.value,
      currency: 'BRL',
      content_name: paymentData.planName,
      content_category: 'subscription',
      content_type: 'product',
      content_ids: [paymentData.plan],
      order_id: paymentData.paymentId,
    };

    // Payload CAPI
    const payload = {
      data: [{
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        user_data: capiUserData,
        custom_data: customData,
        event_source_url: 'https://www.jardinei.com/upgrade',
        action_source: 'website'
      }],
      pixel_id: PIXEL_ID
    };

    console.log('🎯 Enviando Purchase para Facebook CAPI:', {
      eventId,
      value: paymentData.value,
      plan: paymentData.plan,
      email: hashedEmail.substring(0, 16) + '...'
    });

    // Enviar para CAPI com retry
    let success = false;
    let attempts = 0;
    const maxAttempts = 3;

    while (!success && attempts < maxAttempts) {
      try {
        const response = await fetch(CAPI_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const result = await response.json();
          console.log('✅ Purchase enviado para Facebook CAPI:', result);
          success = true;
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (err) {
        attempts++;
        console.error(`❌ Erro CAPI Purchase (tentativa ${attempts}/${maxAttempts}):`, err.message);
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 500 * attempts));
        }
      }
    }

    return success;
  } catch (error) {
    console.error('❌ Erro ao enviar Purchase para Facebook:', error);
    return false;
  }
}

export default async function handler(req, res) {
  // Apenas POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const event = req.body;

    console.log('Webhook Asaas recebido:', event.event, event.payment?.id);
    console.log('Dados do pagamento:', JSON.stringify(event.payment));

    // Tipos de evento do Asaas
    // PAYMENT_CONFIRMED - Pagamento confirmado
    // PAYMENT_RECEIVED - Pagamento recebido
    // PAYMENT_OVERDUE - Pagamento atrasado
    // PAYMENT_DELETED - Pagamento deletado
    // PAYMENT_REFUNDED - Pagamento estornado

    if (event.event === 'PAYMENT_CONFIRMED' || event.event === 'PAYMENT_RECEIVED') {
      const payment = event.payment;

      // Conectar ao Supabase com service role (bypass RLS)
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Pegar o user_id do externalReference (passado no link de pagamento)
      const userId = payment.externalReference;

      if (!userId) {
        console.error('User ID não encontrado no externalReference');
        return res.status(200).json({ received: true, warning: 'user id not found in externalReference' });
      }

      console.log('User ID encontrado:', userId);

      // Determinar o plano baseado no valor ou descrição
      let plan = 'free';
      const value = payment.value || 0;
      const description = (payment.description || '').toLowerCase();

      // Para teste: valores de R$5-8
      // Para produção: R$39-49 (essential), R$79-99 (pro)
      if (description.includes('pro') || value >= 7) {
        plan = 'pro';
      } else if (description.includes('essencial') || value >= 5) {
        plan = 'essential';
      }

      console.log('Plano detectado:', plan, 'valor:', value, 'descrição:', description);

      // Buscar dados do usuário para o Facebook CAPI
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('user_id', userId)
        .single();

      // Buscar email do auth.users
      const { data: authData } = await supabase.auth.admin.getUserById(userId);
      const userEmail = authData?.user?.email || '';

      if (userError) {
        console.error('Erro ao buscar dados do usuário:', userError);
      }

      // Atualizar perfil do usuário diretamente pelo user_id
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          plan: plan,
          plan_status: 'active',
          plan_started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId);

      if (updateError) {
        console.error('Erro ao atualizar perfil:', updateError);
        return res.status(500).json({ error: 'Failed to update profile' });
      }

      // Registrar no histórico de pagamentos
      await supabase
        .from('payment_history')
        .insert({
          user_id: userId,
          amount: value,
          status: 'approved',
          plan: plan,
          payment_type: 'asaas',
          external_id: payment.id,
        });

      console.log('Perfil atualizado com sucesso! User:', userId, 'Plano:', plan);

      // 🎯 FACEBOOK CAPI: Enviar evento Purchase
      const fbUserData = {
        user_id: userId,
        email: userEmail,
        full_name: userData?.full_name || '',
        phone: userData?.phone || '',
      };

      const fbPaymentData = {
        value: value,
        plan: plan,
        planName: description || `JARDINEI ${plan}`,
        paymentId: payment.id,
      };

      const fbSuccess = await sendPurchaseToFacebook(fbUserData, fbPaymentData);
      console.log('🎯 Facebook Purchase:', fbSuccess ? 'enviado com sucesso' : 'falhou');

      return res.status(200).json({
        received: true,
        user_id: userId,
        plan: plan,
        status: 'active',
        facebook_purchase: fbSuccess,
      });
    }

    // Pagamento atrasado ou cancelado
    if (event.event === 'PAYMENT_OVERDUE' || event.event === 'PAYMENT_DELETED' || event.event === 'PAYMENT_REFUNDED') {
      const payment = event.payment;
      const userId = payment.externalReference;

      if (userId) {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        await supabase
          .from('profiles')
          .update({
            plan_status: event.event === 'PAYMENT_OVERDUE' ? 'overdue' : 'cancelled',
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);

        console.log('Plano atualizado:', userId, event.event);
      }

      return res.status(200).json({ received: true });
    }

    return res.status(200).json({ received: true });

  } catch (error) {
    console.error('Erro no webhook Asaas:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
