/**
 * Reativar assinatura - redireciona para nova assinatura
 * POST /api/reactivate-subscription
 * Body: { userId: "xxx", plan: "essential" | "pro", period: "monthly" | "annual" }
 */

import { createClient } from '@supabase/supabase-js';

const asaasToken = process.env.ASAAS_API_KEY;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ASAAS_URL = 'https://api.asaas.com/v3';

// Preços dos planos (produção)
const PLANS = {
  essential_monthly: { value: 49, name: 'JARDINEI Start - Mensal', cycle: 'MONTHLY' },
  essential_annual: { value: 468, name: 'JARDINEI Start - Anual', cycle: 'YEARLY' }, // R$39/mês x 12
  pro_monthly: { value: 99, name: 'JARDINEI Pro - Mensal', cycle: 'MONTHLY' },
  pro_annual: { value: 948, name: 'JARDINEI Pro - Anual', cycle: 'YEARLY' }, // R$79/mês x 12
};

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
    const { userId, plan, period, customerEmail } = req.body;

    if (!userId || !plan || !period) {
      return res.status(400).json({ error: 'userId, plan e period são obrigatórios' });
    }

    const planKey = `${plan}_${period}`;
    const planConfig = PLANS[planKey];

    if (!planConfig) {
      return res.status(400).json({ error: 'Plano inválido' });
    }

    console.log('Reativando assinatura:', { userId, plan, period, customerEmail });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Verificar se ainda está dentro do período pago
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan_status, plan_expires_at')
      .eq('user_id', userId)
      .single();

    const now = new Date();
    const expiresAt = profile?.plan_expires_at ? new Date(profile.plan_expires_at) : null;

    // Se ainda tem tempo de plano, só reativar sem cobrar
    if (expiresAt && expiresAt > now) {
      console.log('Ainda dentro do período pago, reativando sem cobrar');

      await supabase
        .from('profiles')
        .update({
          plan_status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId);

      return res.status(200).json({
        success: true,
        reactivated: true,
        message: 'Assinatura reativada com sucesso!',
        expiresAt: expiresAt.toISOString(),
      });
    }

    // Se expirou, precisa criar nova assinatura no Asaas
    console.log('Período expirado, criando nova assinatura');

    // 2. Buscar cliente existente no Asaas pelo email
    const searchResponse = await fetch(`${ASAAS_URL}/customers?email=${encodeURIComponent(customerEmail)}`, {
      headers: { 'access_token': asaasToken },
    });
    const searchData = await searchResponse.json();
    console.log('Busca cliente Asaas:', searchData);

    let customerId;

    if (searchData.data && searchData.data.length > 0) {
      // Cliente já existe no Asaas - usar ele (já tem CPF/CNPJ cadastrado)
      customerId = searchData.data[0].id;
      console.log('Cliente encontrado no Asaas:', customerId);
    } else {
      // Cliente não existe - precisa criar, então precisa do CPF/CNPJ
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, cnpj, phone')
        .eq('user_id', userId)
        .single();

      const cpfCnpj = profile?.cnpj?.replace(/\D/g, '') || null;
      const phone = profile?.phone?.replace(/\D/g, '') || null;
      const name = profile?.full_name || 'Cliente JARDINEI';

      if (!cpfCnpj) {
        return res.status(400).json({ error: 'CPF/CNPJ não cadastrado', needsCpfCnpj: true });
      }

      // Criar cliente no Asaas
      const createResponse = await fetch(`${ASAAS_URL}/customers`, {
        method: 'POST',
        headers: {
          'access_token': asaasToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name,
          email: customerEmail,
          cpfCnpj: cpfCnpj,
          phone: phone,
          externalReference: userId,
        }),
      });
      const customerData = await createResponse.json();

      if (customerData.errors) {
        console.error('Erro ao criar cliente:', customerData.errors);
        return res.status(400).json({ error: 'Erro ao criar cliente', details: customerData.errors });
      }

      customerId = customerData.id;
      console.log('Cliente criado no Asaas:', customerId);
    }

    // Criar nova assinatura
    const subscriptionResponse = await fetch(`${ASAAS_URL}/subscriptions`, {
      method: 'POST',
      headers: {
        'access_token': asaasToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer: customerId,
        billingType: 'UNDEFINED',
        value: planConfig.value,
        nextDueDate: new Date().toISOString().split('T')[0],
        cycle: planConfig.cycle,
        description: planConfig.name,
        externalReference: userId,
      }),
    });

    const subscriptionData = await subscriptionResponse.json();

    if (subscriptionData.errors) {
      console.error('Erro ao criar assinatura:', subscriptionData.errors);
      return res.status(400).json({ error: 'Erro ao criar assinatura', details: subscriptionData.errors });
    }

    // Buscar URL de pagamento
    const paymentsResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscriptionData.id}/payments`, {
      headers: { 'access_token': asaasToken },
    });
    const paymentsData = await paymentsResponse.json();

    let paymentUrl = null;
    if (paymentsData.data && paymentsData.data.length > 0) {
      paymentUrl = paymentsData.data[0].invoiceUrl;
    }

    // Atualizar status do perfil para pendente
    await supabase
      .from('profiles')
      .update({
        plan_status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    console.log('Assinatura reativada! URL:', paymentUrl);

    return res.status(200).json({
      success: true,
      paymentUrl: paymentUrl,
      subscriptionId: subscriptionData.id,
    });

  } catch (error) {
    console.error('Erro ao reativar assinatura:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
