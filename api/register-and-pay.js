/**
 * Cria conta + pagamento Asaas num unico endpoint, SEM fazer login.
 * Cliente so acessa a plataforma depois de pagar e fazer login manual via /login.
 *
 * POST /api/register-and-pay
 * Body: { name, email, phone, cpfCnpj, password, plan, period, trackingData? }
 * Resp: { success, paymentUrl, subscriptionId, paymentId, userId }
 */

import { createClient } from '@supabase/supabase-js';

const asaasToken = process.env.ASAAS_API_KEY;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ASAAS_URL = 'https://api.asaas.com/v3';

const PLANS = {
  // 🧪 TESTE TEMPORARIO: R$5 no mensal. TODO: reverter pra 97
  essential_monthly: { value: 5, name: 'JARDINEI Mensal', cycle: 'MONTHLY' },
  pro_annual: { value: 804, name: 'JARDINEI Anual', cycle: 'YEARLY' },
};

const ALLOWED_ORIGINS = [
  'https://www.jardinei.com',
  'https://jardinei.com',
  'https://verdepro-proposals.vercel.app',
  'http://localhost:8080',
  'http://localhost:3000',
];

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, email, phone, cpfCnpj, password, plan, period, trackingData } = req.body;

    // Validacao basica
    if (!name || !email || !phone || !cpfCnpj || !password || !plan || !period) {
      return res.status(400).json({ error: 'Campos obrigatorios faltando' });
    }

    const planKey = `${plan}_${period}`;
    const planConfig = PLANS[planKey];
    if (!planConfig) return res.status(400).json({ error: 'Plano invalido' });

    const emailClean = email.trim().toLowerCase();
    const phoneDigits = phone.replace(/\D/g, '');
    const cpfCnpjDigits = cpfCnpj.replace(/\D/g, '');

    if (cpfCnpjDigits.length !== 11 && cpfCnpjDigits.length !== 14) {
      return res.status(400).json({ error: 'CPF/CNPJ invalido' });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Verifica se email ja existe
    const { data: existing } = await supabase.auth.admin.listUsers();
    const existingUser = existing?.users?.find((u) => u.email === emailClean);

    let userId;
    if (existingUser) {
      // Email ja cadastrado — retorna erro pra forcar login
      return res.status(409).json({
        error: 'Este email ja tem cadastro. Faca login pra assinar.',
        alreadyExists: true,
      });
    }

    // 2. Cria usuario no Supabase (email_confirm=true pra nao exigir clique em email)
    const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
      email: emailClean,
      password,
      email_confirm: true,
      user_metadata: { full_name: name },
    });
    if (createErr || !newUser?.user?.id) {
      console.error('Erro ao criar user:', createErr);
      return res.status(500).json({ error: 'Erro ao criar conta. Tenta de novo.' });
    }
    userId = newUser.user.id;
    console.log('✅ User criado:', userId);

    // 3. Cria profile
    const { error: profErr } = await supabase.from('profiles').upsert({
      user_id: userId,
      full_name: name,
      phone: phoneDigits,
      cnpj: cpfCnpjDigits,
      plan: 'free',
      plan_status: 'trial',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    if (profErr) console.warn('⚠️ Erro ao criar profile:', profErr);

    // 4. Cria customer no Asaas (busca por email/CPF se ja existir)
    let customerId;
    const searchByEmail = await fetch(
      `${ASAAS_URL}/customers?email=${encodeURIComponent(emailClean)}`,
      { headers: { access_token: asaasToken } }
    );
    const searchData = await searchByEmail.json();

    if (searchData.data?.length > 0) {
      customerId = searchData.data[0].id;
      // Atualiza dados
      await fetch(`${ASAAS_URL}/customers/${customerId}`, {
        method: 'PUT',
        headers: { access_token: asaasToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email: emailClean, cpfCnpj: cpfCnpjDigits, phone: phoneDigits, externalReference: userId,
        }),
      });
    } else {
      const createCust = await fetch(`${ASAAS_URL}/customers`, {
        method: 'POST',
        headers: { access_token: asaasToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email: emailClean, cpfCnpj: cpfCnpjDigits, phone: phoneDigits, externalReference: userId,
        }),
      });
      const custData = await createCust.json();
      if (custData.errors) {
        console.error('Erro ao criar customer:', custData.errors);
        return res.status(400).json({ error: custData.errors[0]?.description || 'Erro no cadastro Asaas' });
      }
      customerId = custData.id;
    }

    // Salva customer_id no profile
    await supabase.from('profiles').update({ asaas_customer_id: customerId }).eq('user_id', userId);

    // 5. Cria assinatura no Asaas
    const subResp = await fetch(`${ASAAS_URL}/subscriptions`, {
      method: 'POST',
      headers: { access_token: asaasToken, 'Content-Type': 'application/json' },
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
    const subData = await subResp.json();
    if (subData.errors) {
      console.error('Erro ao criar subscription:', subData.errors);
      return res.status(400).json({ error: 'Erro ao criar assinatura' });
    }

    // 6. Pega primeiro pagamento + invoiceUrl
    const paysResp = await fetch(`${ASAAS_URL}/subscriptions/${subData.id}/payments`, {
      headers: { access_token: asaasToken },
    });
    const paysData = await paysResp.json();
    const firstPay = paysData.data?.[0];
    if (!firstPay) {
      return res.status(500).json({ error: 'Pagamento nao gerado' });
    }

    // 7. Atualiza callback URL com payment_id pra tracking dedup
    const successUrl = `https://www.jardinei.com/pagamento-sucesso?plan=${plan}&value=${planConfig.value}&payment_id=${firstPay.id}`;
    await fetch(`${ASAAS_URL}/subscriptions/${subData.id}`, {
      method: 'PUT',
      headers: { access_token: asaasToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback: { successUrl, autoRedirect: true } }),
    });

    // 8. Salva checkout_tracking (fbp/fbc/IP/UA) pra webhook usar no CAPI
    const resolvedIP = trackingData?.clientIP
      || (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
      || req.headers['x-real-ip']
      || null;

    try {
      await supabase.from('checkout_tracking').insert({
        user_id: userId,
        asaas_subscription_id: subData.id,
        asaas_payment_id: firstPay.id,
        fbp: trackingData?.fbp || null,
        fbc: trackingData?.fbc || null,
        client_ip: resolvedIP,
        user_agent: trackingData?.userAgent || req.headers['user-agent'] || null,
        event_source_url: trackingData?.sourceUrl || null,
      });
    } catch (tErr) {
      console.warn('⚠️ Falha ao salvar checkout_tracking:', tErr);
    }

    return res.status(200).json({
      success: true,
      userId,
      subscriptionId: subData.id,
      paymentId: firstPay.id,
      paymentUrl: firstPay.invoiceUrl || `https://www.asaas.com/c/${subData.id}`,
    });
  } catch (err) {
    console.error('❌ register-and-pay:', err);
    return res.status(500).json({ error: 'Erro interno' });
  }
}
