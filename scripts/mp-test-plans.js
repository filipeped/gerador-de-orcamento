/**
 * Script para criar planos de TESTE no Mercado Pago (R$ 1-3)
 * Execute: node scripts/mp-test-plans.js
 */

const ACCESS_TOKEN = 'APP_USR-2175477317609351-100815-93791b4122c374e831f4e5b82d0a939f-528167998';

// IDs dos planos para cancelar (todos os criados anteriormente)
const PLANS_TO_CANCEL = [
  // Planos originais
  '883c5450ff3349ec83f0ec1c37dfde1f',
  'be78f4b34eae424c8d7e4e042a07aaa2',
  'ca9435ebc33a48d5a3917e19cbf2409c',
  'b1ac3517e8df48f79a6fbf85694e5810',
  // Planos novos
  '6cd28c3af7d1407cba8b84e593f16ad8',
  'd366f6933e2f4acfae7e9e8020fb5c4b',
  '39312b9932a54413bb3633e7350f7aa1',
  '1a6a92b4b085425e802dff725a952e85',
];

async function cancelPlan(planId) {
  try {
    const response = await fetch(`https://api.mercadopago.com/preapproval_plan/${planId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    const data = await response.json();
    return { id: planId, status: data.status || data.error || 'done' };
  } catch (err) {
    return { id: planId, error: err.message };
  }
}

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
  console.log('=== CANCELANDO PLANOS ANTIGOS ===\n');

  for (const planId of PLANS_TO_CANCEL) {
    const result = await cancelPlan(planId);
    console.log(`Plano ${planId}: ${result.status || result.error}`);
  }

  console.log('\n=== CRIANDO PLANOS DE TESTE ===\n');

  // Plano Essencial Mensal - R$ 1,00 (TESTE)
  const essentialMonthly = await createPlan({
    reason: 'JARDINEI Essencial - Mensal (TESTE)',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 1.00,
      currency_id: 'BRL',
    },
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Mensal (R$1):', essentialMonthly.id || essentialMonthly.error);

  // Plano Essencial Anual - R$ 2,00 (TESTE)
  const essentialAnnual = await createPlan({
    reason: 'JARDINEI Essencial - Anual (TESTE)',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 2.00,
      currency_id: 'BRL',
    },
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Essencial Anual (R$2):', essentialAnnual.id || essentialAnnual.error);

  // Plano Pro Mensal - R$ 2,00 (TESTE)
  const proMonthly = await createPlan({
    reason: 'JARDINEI Profissional - Mensal (TESTE)',
    auto_recurring: {
      frequency: 1,
      frequency_type: 'months',
      transaction_amount: 2.00,
      currency_id: 'BRL',
    },
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Mensal (R$2):', proMonthly.id || proMonthly.error);

  // Plano Pro Anual - R$ 3,00 (TESTE)
  const proAnnual = await createPlan({
    reason: 'JARDINEI Profissional - Anual (TESTE)',
    auto_recurring: {
      frequency: 12,
      frequency_type: 'months',
      transaction_amount: 3.00,
      currency_id: 'BRL',
    },
    back_url: 'https://www.jardinei.com/dashboard?payment=success',
  });
  console.log('Pro Anual (R$3):', proAnnual.id || proAnnual.error);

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

  console.log('\n=== IDs DOS PLANOS DE TESTE (guardar para cancelar depois) ===\n');
  console.log('ESSENTIAL_MONTHLY:', essentialMonthly.id);
  console.log('ESSENTIAL_ANNUAL:', essentialAnnual.id);
  console.log('PRO_MONTHLY:', proMonthly.id);
  console.log('PRO_ANNUAL:', proAnnual.id);
}

main().catch(console.error);
