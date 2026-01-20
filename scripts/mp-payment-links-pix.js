/**
 * Criar Links de Pagamento ÚNICOS com PIX habilitado
 * (Não é assinatura recorrente - cliente paga uma vez)
 * Execute: node scripts/mp-payment-links-pix.js
 */

const ACCESS_TOKEN = 'APP_USR-2175477317609351-100815-93791b4122c374e831f4e5b82d0a939f-528167998';

async function createPaymentPreference(data) {
  const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return await response.json();
}

async function main() {
  console.log('Criando links de pagamento com PIX...\n');

  // Essencial Mensal - R$ 1,00 (TESTE)
  const essentialMonthly = await createPaymentPreference({
    items: [{
      title: 'JARDINEI Essencial - Mensal',
      quantity: 1,
      currency_id: 'BRL',
      unit_price: 1.00,
    }],
    payment_methods: {
      excluded_payment_types: [],
      installments: 1,
    },
    back_urls: {
      success: 'https://www.jardinei.com/dashboard?payment=success',
      failure: 'https://www.jardinei.com/dashboard?payment=failure',
      pending: 'https://www.jardinei.com/dashboard?payment=pending',
    },
    auto_return: 'approved',
    notification_url: 'https://www.jardinei.com/api/webhook-mp',
  });
  console.log('Essencial Mensal:', essentialMonthly.init_point ? 'OK' : essentialMonthly);

  // Essencial Anual - R$ 2,00 (TESTE)
  const essentialAnnual = await createPaymentPreference({
    items: [{
      title: 'JARDINEI Essencial - Anual',
      quantity: 1,
      currency_id: 'BRL',
      unit_price: 2.00,
    }],
    payment_methods: {
      excluded_payment_types: [],
      installments: 1,
    },
    back_urls: {
      success: 'https://www.jardinei.com/dashboard?payment=success',
      failure: 'https://www.jardinei.com/dashboard?payment=failure',
      pending: 'https://www.jardinei.com/dashboard?payment=pending',
    },
    auto_return: 'approved',
    notification_url: 'https://www.jardinei.com/api/webhook-mp',
  });
  console.log('Essencial Anual:', essentialAnnual.init_point ? 'OK' : essentialAnnual);

  // Pro Mensal - R$ 2,00 (TESTE)
  const proMonthly = await createPaymentPreference({
    items: [{
      title: 'JARDINEI Pro - Mensal',
      quantity: 1,
      currency_id: 'BRL',
      unit_price: 2.00,
    }],
    payment_methods: {
      excluded_payment_types: [],
      installments: 1,
    },
    back_urls: {
      success: 'https://www.jardinei.com/dashboard?payment=success',
      failure: 'https://www.jardinei.com/dashboard?payment=failure',
      pending: 'https://www.jardinei.com/dashboard?payment=pending',
    },
    auto_return: 'approved',
    notification_url: 'https://www.jardinei.com/api/webhook-mp',
  });
  console.log('Pro Mensal:', proMonthly.init_point ? 'OK' : proMonthly);

  // Pro Anual - R$ 3,00 (TESTE)
  const proAnnual = await createPaymentPreference({
    items: [{
      title: 'JARDINEI Pro - Anual',
      quantity: 1,
      currency_id: 'BRL',
      unit_price: 3.00,
    }],
    payment_methods: {
      excluded_payment_types: [],
      installments: 1,
    },
    back_urls: {
      success: 'https://www.jardinei.com/dashboard?payment=success',
      failure: 'https://www.jardinei.com/dashboard?payment=failure',
      pending: 'https://www.jardinei.com/dashboard?payment=pending',
    },
    auto_return: 'approved',
    notification_url: 'https://www.jardinei.com/api/webhook-mp',
  });
  console.log('Pro Anual:', proAnnual.init_point ? 'OK' : proAnnual);

  console.log('\n=== LINKS COM PIX ===\n');
  if (essentialMonthly.init_point) console.log('VITE_MP_ESSENTIAL_MONTHLY=' + essentialMonthly.init_point);
  if (essentialAnnual.init_point) console.log('VITE_MP_ESSENTIAL_ANNUAL=' + essentialAnnual.init_point);
  if (proMonthly.init_point) console.log('VITE_MP_PRO_MONTHLY=' + proMonthly.init_point);
  if (proAnnual.init_point) console.log('VITE_MP_PRO_ANNUAL=' + proAnnual.init_point);
}

main().catch(console.error);
