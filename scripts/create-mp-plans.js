/**
 * Script para criar planos de assinatura no Mercado Pago
 * Execute: node scripts/create-mp-plans.js
 */

const ACCESS_TOKEN = 'APP_USR-2175477317609351-100815-93791b4122c374e831f4e5b82d0a939f-528167998';

async function createPlan(planData) {
  const response = await fetch('https://api.mercadopago.com/preapproval_plan', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(planData),
  });

  const data = await response.json();
  return data;
}

async function main() {
  console.log('Criando planos de assinatura no Mercado Pago...\n');

  // Métodos de pagamento permitidos (cartão, boleto e PIX)
  const paymentMethods = {
    allowed: [
      { type: 'credit_card' },
      { type: 'debit_card' },
      { type: 'ticket' },      // Boleto
      { type: 'bank_transfer' } // PIX
    ]
  };

  // Plano Essencial Mensal - R$ 49,90/mês
  const essentialMonthly = await createPlan({
    reason: 'JARDINEI Essencial - Mensal',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 49.90,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethods,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Mensal:', essentialMonthly);

  // Plano Essencial Anual - R$ 39/mês = R$ 468/ano
  const essentialAnnual = await createPlan({
    reason: 'JARDINEI Essencial - Anual',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 468.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethods,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Anual:', essentialAnnual);

  // Plano Pro Mensal - R$ 99/mês
  const proMonthly = await createPlan({
    reason: 'JARDINEI Profissional - Mensal',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 99.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethods,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Mensal:', proMonthly);

  // Plano Pro Anual - R$ 79/mês = R$ 948/ano
  const proAnnual = await createPlan({
    reason: 'JARDINEI Profissional - Anual',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 948.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethods,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Anual:', proAnnual);

  console.log('\n=== LINKS PARA CONFIGURAR NO VERCEL ===\n');

  if (essentialMonthly.init_point) {
    console.log(`VITE_MP_ESSENTIAL_MONTHLY=${essentialMonthly.init_point}`);
  }
  if (essentialAnnual.init_point) {
    console.log(`VITE_MP_ESSENTIAL_ANNUAL=${essentialAnnual.init_point}`);
  }
  if (proMonthly.init_point) {
    console.log(`VITE_MP_PRO_MONTHLY=${proMonthly.init_point}`);
  }
  if (proAnnual.init_point) {
    console.log(`VITE_MP_PRO_ANNUAL=${proAnnual.init_point}`);
  }
}

main().catch(console.error);
