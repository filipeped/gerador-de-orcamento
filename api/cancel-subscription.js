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

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    console.log('Cancelando assinatura para user:', userId);

    // Buscar assinaturas ativas do usuário no Asaas (por externalReference)
    const searchResponse = await fetch(
      `${ASAAS_URL}/subscriptions?externalReference=${userId}&status=ACTIVE`,
      { headers: { 'access_token': asaasToken } }
    );
    const searchData = await searchResponse.json();

    console.log('Assinaturas encontradas:', searchData);

    // Cancelar assinaturas no Asaas se existirem (opcional)
    if (searchData.data && searchData.data.length > 0) {
      for (const subscription of searchData.data) {
        console.log('Cancelando assinatura no Asaas:', subscription.id);

        const cancelResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscription.id}`, {
          method: 'DELETE',
          headers: { 'access_token': asaasToken },
        });

        if (!cancelResponse.ok) {
          const errorData = await cancelResponse.json();
          console.error('Erro ao cancelar no Asaas:', errorData);
        }
      }
    } else {
      console.log('Nenhuma assinatura no Asaas, cancelando apenas localmente');
    }

    // Buscar dados do perfil para calcular data de expiração
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan_started_at')
      .eq('user_id', userId)
      .single();

    // Calcular data de expiração (1 ano para anual, assumindo plano anual)
    let planExpiresAt = new Date();
    if (profile?.plan_started_at) {
      const startDate = new Date(profile.plan_started_at);
      planExpiresAt = new Date(startDate);
      planExpiresAt.setFullYear(planExpiresAt.getFullYear() + 1); // Adiciona 1 ano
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
