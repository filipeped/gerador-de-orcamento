/**
 * Atualizar forma de pagamento no Asaas
 * POST /api/update-payment-method
 * Body: { userId: "xxx", billingType: "PIX" | "BOLETO" | "CREDIT_CARD" }
 */

const asaasToken = process.env.ASAAS_API_KEY;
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
    const { userId, billingType } = req.body;

    if (!userId || !billingType) {
      return res.status(400).json({ error: 'userId e billingType são obrigatórios' });
    }

    // Validar billingType
    const validTypes = ['PIX', 'BOLETO', 'CREDIT_CARD', 'UNDEFINED'];
    if (!validTypes.includes(billingType)) {
      return res.status(400).json({ error: 'billingType inválido' });
    }

    console.log('Atualizando forma de pagamento:', { userId, billingType });

    // Buscar assinaturas ativas do usuário no Asaas
    const searchResponse = await fetch(
      `${ASAAS_URL}/subscriptions?externalReference=${userId}&status=ACTIVE`,
      { headers: { 'access_token': asaasToken } }
    );
    const searchData = await searchResponse.json();

    if (!searchData.data || searchData.data.length === 0) {
      return res.status(404).json({ error: 'Nenhuma assinatura ativa encontrada' });
    }

    // Atualizar a primeira assinatura ativa
    const subscription = searchData.data[0];
    console.log('Atualizando assinatura:', subscription.id);

    const updateResponse = await fetch(`${ASAAS_URL}/subscriptions/${subscription.id}`, {
      method: 'PUT',
      headers: {
        'access_token': asaasToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billingType: billingType,
      }),
    });

    const updateData = await updateResponse.json();

    if (updateData.errors) {
      console.error('Erro ao atualizar:', updateData.errors);
      return res.status(400).json({ error: 'Erro ao atualizar forma de pagamento', details: updateData.errors });
    }

    console.log('Forma de pagamento atualizada!');

    return res.status(200).json({
      success: true,
      message: 'Forma de pagamento atualizada com sucesso',
      billingType: billingType,
    });

  } catch (error) {
    console.error('Erro ao atualizar forma de pagamento:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
