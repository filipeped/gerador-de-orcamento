/**
 * Webhook do Mercado Pago para processar notificações de pagamento
 * URL: https://www.jardinei.com/api/webhook-mp
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const mpAccessToken = process.env.MP_ACCESS_TOKEN;

export default async function handler(req, res) {
  // Apenas POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { type, data } = req.body;

    console.log('Webhook recebido:', type, data);

    // Verificar se é notificação de assinatura
    if (type === 'subscription_preapproval' || type === 'subscription_authorized_payment') {
      const subscriptionId = data.id;

      // Buscar detalhes da assinatura no Mercado Pago
      const mpResponse = await fetch(`https://api.mercadopago.com/preapproval/${subscriptionId}`, {
        headers: {
          'Authorization': `Bearer ${mpAccessToken}`,
        },
      });

      const subscription = await mpResponse.json();
      console.log('Detalhes da assinatura:', subscription);

      // Conectar ao Supabase com service role (bypass RLS)
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Extrair email do payer
      const payerEmail = subscription.payer_email || subscription.payer?.email;

      if (!payerEmail) {
        console.error('Email do pagador não encontrado');
        return res.status(200).json({ received: true, warning: 'payer email not found' });
      }

      // Determinar o plano baseado no valor
      let plan = 'free';
      const amount = subscription.auto_recurring?.transaction_amount || 0;
      if (amount >= 90) {
        plan = 'pro';
      } else if (amount >= 40) {
        plan = 'essential';
      }

      // Determinar status do plano
      let planStatus = 'active';
      if (subscription.status === 'paused') {
        planStatus = 'paused';
      } else if (subscription.status === 'cancelled') {
        planStatus = 'cancelled';
      } else if (subscription.status === 'pending') {
        planStatus = 'pending';
      }

      // Buscar usuário pelo email na tabela auth.users
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();

      if (authError) {
        console.error('Erro ao buscar usuários:', authError);
        return res.status(200).json({ received: true, warning: 'auth error' });
      }

      // Encontrar usuário pelo email
      const authUser = authData.users.find(u => u.email === payerEmail);

      if (!authUser) {
        console.error('Usuário não encontrado:', payerEmail);
        return res.status(200).json({ received: true, warning: 'user not found' });
      }

      const profile = { user_id: authUser.id };

      // Atualizar perfil do usuário
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          plan: plan,
          plan_status: planStatus,
          mp_subscription_id: subscriptionId,
          mp_customer_id: subscription.payer_id,
          plan_started_at: subscription.date_created,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', profile.user_id);

      if (updateError) {
        console.error('Erro ao atualizar perfil:', updateError);
        return res.status(500).json({ error: 'Failed to update profile' });
      }

      // Registrar no histórico de pagamentos
      await supabase
        .from('payment_history')
        .insert({
          user_id: profile.user_id,
          mp_payment_id: subscription.last_payment_id,
          mp_subscription_id: subscriptionId,
          amount: amount,
          status: planStatus === 'active' ? 'approved' : planStatus,
          plan: plan,
          payment_type: 'subscription',
        });

      console.log('Perfil atualizado com sucesso:', payerEmail, plan, planStatus);

      return res.status(200).json({
        received: true,
        user: payerEmail,
        plan: plan,
        status: planStatus,
      });
    }

    // Notificação de pagamento individual
    if (type === 'payment') {
      const paymentId = data.id;

      // Buscar detalhes do pagamento
      const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${mpAccessToken}`,
        },
      });

      const payment = await mpResponse.json();
      console.log('Detalhes do pagamento:', payment);

      // Se o pagamento foi recusado, pausar o plano
      if (payment.status === 'rejected' || payment.status === 'cancelled') {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const payerEmail = payment.payer?.email;

        if (payerEmail) {
          // Buscar usuário pelo email
          const { data: authData } = await supabase.auth.admin.listUsers();
          const authUser = authData?.users?.find(u => u.email === payerEmail);

          if (authUser) {
            await supabase
              .from('profiles')
              .update({
                plan_status: 'expired',
                updated_at: new Date().toISOString(),
              })
              .eq('user_id', authUser.id);

            console.log('Plano expirado por pagamento recusado:', payerEmail);
          }
        }
      }

      return res.status(200).json({ received: true });
    }

    return res.status(200).json({ received: true });

  } catch (error) {
    console.error('Erro no webhook:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
