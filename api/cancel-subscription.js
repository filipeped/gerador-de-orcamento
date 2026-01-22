/**
 * Cancelar assinatura no Asaas
 * POST /api/cancel-subscription
 * Body: { userId: "xxx" }
 */

import { createClient } from '@supabase/supabase-js';

const asaasToken = process.env.ASAAS_API_KEY;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ASAAS_URL = 'https://api.asaas.com/v3';

// Domínios permitidos
const ALLOWED_ORIGINS = [
  'https://www.jardinei.com',
  'https://jardinei.com',
  'https://verdepro-proposals.vercel.app',
  'http://localhost:8080',
  'http://localhost:3000',
];

export default async function handler(req, res) {
  // CORS restrito
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, userEmail } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    console.log('Cancelando assinatura para user:', userId, 'email:', userEmail);

    let subscriptionsToCancel = [];

    // 1. Buscar por externalReference (userId)
    const searchByRef = await fetch(
      `${ASAAS_URL}/subscriptions?externalReference=${userId}&status=ACTIVE`,
      { headers: { 'access_token': asaasToken } }
    );
    const refData = await searchByRef.json();
    console.log('Assinaturas por externalReference:', refData);

    if (refData.data && refData.data.length > 0) {
      subscriptionsToCancel = refData.data;
    }

    // 2. Se não encontrou e tem email, buscar pelo cliente
    if (subscriptionsToCancel.length === 0 && userEmail) {
      // Buscar cliente pelo email
      const customerSearch = await fetch(
        `${ASAAS_URL}/customers?email=${encodeURIComponent(userEmail)}`,
        { headers: { 'access_token': asaasToken } }
      );
      const customerData = await customerSearch.json();
      console.log('Cliente encontrado:', customerData);

      if (customerData.data && customerData.data.length > 0) {
        const customerId = customerData.data[0].id;

        // Buscar assinaturas do cliente
        const searchByCust = await fetch(
          `${ASAAS_URL}/subscriptions?customer=${customerId}&status=ACTIVE`,
          { headers: { 'access_token': asaasToken } }
        );
        const custData = await searchByCust.json();
        console.log('Assinaturas por cliente:', custData);

        if (custData.data && custData.data.length > 0) {
          subscriptionsToCancel = custData.data;
        }
      }
    }

    // Cancelar assinaturas encontradas
    if (subscriptionsToCancel.length > 0) {
      for (const subscription of subscriptionsToCancel) {
        console.log('Cancelando assinatura no Asaas:', subscription.id);

        const cancelResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscription.id}`, {
          method: 'DELETE',
          headers: { 'access_token': asaasToken },
        });

        if (!cancelResponse.ok) {
          const errorData = await cancelResponse.json();
          console.error('Erro ao cancelar no Asaas:', errorData);
        } else {
          console.log('Assinatura cancelada no Asaas:', subscription.id);
        }
      }
    } else {
      console.log('Nenhuma assinatura ativa no Asaas');
    }

    // Buscar dados do perfil para calcular data de expiração
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan_started_at, plan_period')
      .eq('user_id', userId)
      .single();

    // Calcular data de expiração baseado no período do plano
    let planExpiresAt = new Date();
    if (profile?.plan_started_at) {
      const startDate = new Date(profile.plan_started_at);
      planExpiresAt = new Date(startDate);

      // Verificar se é plano anual ou mensal
      const isAnnual = profile.plan_period === 'annual' || profile.plan_period === 'yearly';
      if (isAnnual) {
        planExpiresAt.setFullYear(planExpiresAt.getFullYear() + 1); // Adiciona 1 ano
      } else {
        planExpiresAt.setMonth(planExpiresAt.getMonth() + 1); // Adiciona 1 mês
      }
    } else {
      // Se não tem data de início, expira em 30 dias
      planExpiresAt.setDate(planExpiresAt.getDate() + 30);
    }

    // Atualizar perfil - mantém o plano mas marca como cancelado
    await supabase
      .from('profiles')
      .update({
        plan_status: 'cancelled',
        plan_expires_at: planExpiresAt.toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    console.log('Assinatura cancelada! Acesso até:', planExpiresAt);

    return res.status(200).json({
      success: true,
      message: 'Assinatura cancelada com sucesso',
      planExpiresAt: planExpiresAt.toISOString(),
    });

  } catch (error) {
    console.error('Erro ao cancelar assinatura:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
