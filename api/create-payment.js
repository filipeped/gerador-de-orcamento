/**
 * Criar pagamento no Asaas com externalReference (user_id)
 * POST /api/create-payment
 * Body: { plan: "essential" | "pro", period: "monthly" | "annual", userId: "xxx" }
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
    const { plan, period, userId, customerEmail, customerName, cpfCnpj: cpfCnpjFromBody } = req.body;

    console.log('Criando pagamento:', { plan, period, userId, customerEmail, cpfCnpjFromBody });

    if (!plan || !period || !userId) {
      return res.status(400).json({ error: 'Missing required fields: plan, period, userId' });
    }

    const planKey = `${plan}_${period}`;
    const planConfig = PLANS[planKey];

    if (!planConfig) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    // Buscar dados do perfil no Supabase (para pegar CNPJ/CPF)
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, cnpj, phone')
      .eq('user_id', userId)
      .single();

    if (profileError) {
      console.error('Erro ao buscar perfil:', profileError);
    }

    // Usar CPF/CNPJ do body (se veio do formulário) ou do perfil
    const cpfCnpjRaw = cpfCnpjFromBody || profile?.cnpj || null;
    const cpfCnpj = cpfCnpjRaw?.replace(/\D/g, '') || null; // Remove formatação
    const phone = profile?.phone?.replace(/\D/g, '') || null;
    const name = profile?.full_name || customerName || 'Cliente JARDINEI';

    console.log('Dados do perfil:', { name, cpfCnpj, phone, cpfCnpjFromBody });

    // Verificar se tem CPF/CNPJ cadastrado
    if (!cpfCnpj) {
      return res.status(400).json({
        error: 'CPF ou CNPJ não cadastrado',
        message: 'Por favor, preencha seu CPF ou CNPJ nas configurações antes de assinar.',
        needsCpfCnpj: true
      });
    }

    // Salvar CPF/CNPJ no perfil do Supabase se veio do formulário (para ter depois)
    if (cpfCnpjFromBody) {
      console.log('Salvando CPF/CNPJ no perfil:', cpfCnpjFromBody);
      await supabase
        .from('profiles')
        .upsert({
          user_id: userId,
          cnpj: cpfCnpjFromBody, // Salva formatado
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });
    }

    // 1. Criar ou buscar cliente no Asaas
    let customerId;

    // Buscar cliente pelo email
    const searchResponse = await fetch(`${ASAAS_URL}/customers?email=${encodeURIComponent(customerEmail)}`, {
      headers: { 'access_token': asaasToken },
    });
    const searchData = await searchResponse.json();

    if (searchData.data && searchData.data.length > 0) {
      customerId = searchData.data[0].id;
      console.log('Cliente encontrado:', customerId);

      // Atualizar CPF/CNPJ se necessário
      if (cpfCnpj) {
        await fetch(`${ASAAS_URL}/customers/${customerId}`, {
          method: 'PUT',
          headers: {
            'access_token': asaasToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cpfCnpj: cpfCnpj,
          }),
        });
        console.log('CPF/CNPJ atualizado no cliente');
      }
    } else {
      // Criar novo cliente
      const createCustomerResponse = await fetch(`${ASAAS_URL}/customers`, {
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
      const customerData = await createCustomerResponse.json();

      if (customerData.errors) {
        console.error('Erro ao criar cliente:', customerData.errors);
        return res.status(400).json({ error: 'Failed to create customer', details: customerData.errors });
      }

      customerId = customerData.id;
      console.log('Cliente criado:', customerId);
    }

    // 2. Criar assinatura com externalReference
    const subscriptionResponse = await fetch(`${ASAAS_URL}/subscriptions`, {
      method: 'POST',
      headers: {
        'access_token': asaasToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer: customerId,
        billingType: 'UNDEFINED', // PIX, Cartão ou Boleto
        value: planConfig.value,
        nextDueDate: new Date().toISOString().split('T')[0], // Hoje
        cycle: planConfig.cycle,
        description: planConfig.name,
        externalReference: userId, // User ID do JARDINEI
      }),
    });

    const subscriptionData = await subscriptionResponse.json();

    if (subscriptionData.errors) {
      console.error('Erro ao criar assinatura:', subscriptionData.errors);
      return res.status(400).json({ error: 'Failed to create subscription', details: subscriptionData.errors });
    }

    console.log('Assinatura criada:', subscriptionData.id);

    // 3. Buscar o primeiro pagamento da assinatura para pegar a URL
    const paymentsResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscriptionData.id}/payments`, {
      headers: { 'access_token': asaasToken },
    });
    const paymentsData = await paymentsResponse.json();

    let paymentUrl = null;
    if (paymentsData.data && paymentsData.data.length > 0) {
      paymentUrl = paymentsData.data[0].invoiceUrl;
    }

    return res.status(200).json({
      success: true,
      subscriptionId: subscriptionData.id,
      paymentUrl: paymentUrl || `https://www.asaas.com/c/${subscriptionData.id}`,
    });

  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
