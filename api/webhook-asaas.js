/**
 * Webhook do Asaas para processar notificações de pagamento
 * URL: https://www.jardinei.com/api/webhook-asaas
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const asaasToken = process.env.ASAAS_API_KEY;

export default async function handler(req, res) {
  // Apenas POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const event = req.body;

    console.log('Webhook Asaas recebido:', event.event, event.payment?.id);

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

      // Extrair email do cliente
      const customerEmail = payment.customer?.email;

      if (!customerEmail) {
        console.error('Email do cliente não encontrado');
        return res.status(200).json({ received: true, warning: 'customer email not found' });
      }

      // Determinar o plano baseado no valor ou descrição
      let plan = 'free';
      const value = payment.value || 0;
      const description = payment.description?.toLowerCase() || '';

      if (description.includes('pro') || value >= 79) {
        plan = 'pro';
      } else if (description.includes('essencial') || value >= 39) {
        plan = 'essential';
      }

      // Buscar usuário pelo email na tabela auth.users
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();

      if (authError) {
        console.error('Erro ao buscar usuários:', authError);
        return res.status(200).json({ received: true, warning: 'auth error' });
      }

      // Encontrar usuário pelo email
      const authUser = authData.users.find(u => u.email === customerEmail);

      if (!authUser) {
        console.error('Usuário não encontrado:', customerEmail);
        return res.status(200).json({ received: true, warning: 'user not found' });
      }

      // Atualizar perfil do usuário
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          plan: plan,
          plan_status: 'active',
          plan_started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', authUser.id);

      if (updateError) {
        console.error('Erro ao atualizar perfil:', updateError);
        return res.status(500).json({ error: 'Failed to update profile' });
      }

      // Registrar no histórico de pagamentos
      await supabase
        .from('payment_history')
        .insert({
          user_id: authUser.id,
          amount: value,
          status: 'approved',
          plan: plan,
          payment_type: 'asaas',
          external_id: payment.id,
        });

      console.log('Perfil atualizado com sucesso:', customerEmail, plan);

      return res.status(200).json({
        received: true,
        user: customerEmail,
        plan: plan,
        status: 'active',
      });
    }

    // Pagamento atrasado ou cancelado
    if (event.event === 'PAYMENT_OVERDUE' || event.event === 'PAYMENT_DELETED' || event.event === 'PAYMENT_REFUNDED') {
      const payment = event.payment;
      const customerEmail = payment.customer?.email;

      if (customerEmail) {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Buscar usuário pelo email
        const { data: authData } = await supabase.auth.admin.listUsers();
        const authUser = authData?.users?.find(u => u.email === customerEmail);

        if (authUser) {
          await supabase
            .from('profiles')
            .update({
              plan_status: event.event === 'PAYMENT_OVERDUE' ? 'overdue' : 'cancelled',
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', authUser.id);

          console.log('Plano atualizado:', customerEmail, event.event);
        }
      }

      return res.status(200).json({ received: true });
    }

    return res.status(200).json({ received: true });

  } catch (error) {
    console.error('Erro no webhook Asaas:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
