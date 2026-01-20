/**
 * Script para criar planos de TESTE com BOLETO habilitado
 * Execute: node scripts/mp-plans-with-boleto.js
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
  return await response.json();
}

async function main() {
  console.log('Criando planos com BOLETO habilitado...\n');

  // Configuração de métodos de pagamento (cartão + boleto)
  const paymentMethodsAllowed = {
    payment_types: [
      { id: "credit_card" },
      { id: "debit_card" }
    ],
    payment_methods: [
      { id: "bolbradesco" },
      { id: "pec" }  // Pagamento em lotérica
    ]
  };

  // Plano Essencial Mensal - R$ 1,00 (TESTE)
  const essentialMonthly = await createPlan({
    reason: 'JARDINEI Essencial Mensal v2',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 1.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethodsAllowed,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Mensal:', essentialMonthly);

  // Plano Essencial Anual - R$ 2,00 (TESTE)
  const essentialAnnual = await createPlan({
    reason: 'JARDINEI Essencial Anual v2',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 2.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethodsAllowed,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Anual:', essentialAnnual);

  // Plano Pro Mensal - R$ 2,00 (TESTE)
  const proMonthly = await createPlan({
    reason: 'JARDINEI Pro Mensal v2',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 2.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethodsAllowed,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Mensal:', proMonthly);

  // Plano Pro Anual - R$ 3,00 (TESTE)
  const proAnnual = await createPlan({
    reason: 'JARDINEI Pro Anual v2',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 3.00,
      currency_id: 'BRL',
    },
    payment_methods_allowed: paymentMethodsAllowed,
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Anual:', proAnnual);

  console.log('\n=== NOVOS LINKS PARA O VERCEL ===\n');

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

  console.log('\n=== IDs DOS PLANOS ===\n');
  console.log('ESSENTIAL_MONTHLY:', essentialMonthly.id);
  console.log('ESSENTIAL_ANNUAL:', essentialAnnual.id);
  console.log('PRO_MONTHLY:', proMonthly.id);
  console.log('PRO_ANNUAL:', proAnnual.id);
}

main().catch(console.error);
