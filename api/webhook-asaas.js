/**
 * Webhook do Asaas para processar notificações de pagamento
 * URL: https://www.jardinei.com/api/webhook-asaas
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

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

      return res.status(200).json({
        received: true,
        user_id: userId,
        plan: plan,
        status: 'active',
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
