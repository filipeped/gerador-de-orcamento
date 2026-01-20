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

    if (!searchData.data || searchData.data.length === 0) {
      return res.status(404).json({ error: 'Nenhuma assinatura ativa encontrada' });
    }

    // Cancelar todas as assinaturas ativas
    for (const subscription of searchData.data) {
      console.log('Cancelando assinatura:', subscription.id);

      const cancelResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscription.id}`, {
        method: 'DELETE',
        headers: { 'access_token': asaasToken },
      });

      if (!cancelResponse.ok) {
        const errorData = await cancelResponse.json();
        console.error('Erro ao cancelar:', errorData);
      }
    }

    // Atualizar perfil no Supabase
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    await supabase
      .from('profiles')
      .update({
        plan: 'free',
        plan_status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    console.log('Assinatura cancelada com sucesso!');

    return res.status(200).json({
      success: true,
      message: 'Assinatura cancelada com sucesso',
    });

  } catch (error) {
    console.error('Erro ao cancelar assinatura:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
