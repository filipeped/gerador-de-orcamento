/**
 * API para gerenciar links de pagamento do Asaas
 * GET /api/manage-asaas - Lista links ativos
 * DELETE /api/manage-asaas - Deleta todos os links
 * POST /api/manage-asaas - Cria novos links com preços atualizados
 */

const asaasToken = process.env.ASAAS_API_KEY;
const ASAAS_URL = 'https://api.asaas.com/v3';

// Preços atualizados (sincronizado com Upgrade.tsx)
const PLANS = {
  essential_monthly: { value: 67, name: 'JARDINEI Start - Mensal', cycle: 'MONTHLY' },
  essential_annual: { value: 684, name: 'JARDINEI Start - Anual', cycle: 'YEARLY' },
  pro_monthly: { value: 87, name: 'JARDINEI ProMax - Mensal', cycle: 'MONTHLY' },
  pro_annual: { value: 888, name: 'JARDINEI ProMax - Anual', cycle: 'YEARLY' },
};

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!asaasToken) {
    return res.status(500).json({ error: 'ASAAS_API_KEY não configurada' });
  }

  try {
    // GET - Listar links de pagamento e assinaturas ativas
    if (req.method === 'GET') {
      console.log('📋 Listando links e assinaturas do Asaas...');

      // Listar payment links
      const linksResponse = await fetch(`${ASAAS_URL}/paymentLinks?limit=100`, {
        headers: { 'access_token': asaasToken },
      });
      const linksData = await linksResponse.json();

      // Listar assinaturas ativas
      const subsResponse = await fetch(`${ASAAS_URL}/subscriptions?status=ACTIVE&limit=100`, {
        headers: { 'access_token': asaasToken },
      });
      const subsData = await subsResponse.json();

      return res.status(200).json({
        paymentLinks: linksData.data || [],
        totalLinks: linksData.totalCount || 0,
        subscriptions: subsData.data || [],
        totalSubscriptions: subsData.totalCount || 0,
      });
    }

    // DELETE - Deletar todos os payment links
    if (req.method === 'DELETE') {
      console.log('🗑️ Deletando payment links do Asaas...');

      // Listar todos os links
      const linksResponse = await fetch(`${ASAAS_URL}/paymentLinks?limit=100`, {
        headers: { 'access_token': asaasToken },
      });
      const linksData = await linksResponse.json();

      const links = linksData.data || [];
      const deleted = [];
      const errors = [];

      for (const link of links) {
        try {
          const deleteResponse = await fetch(`${ASAAS_URL}/paymentLinks/${link.id}`, {
            method: 'DELETE',
            headers: { 'access_token': asaasToken },
          });

          if (deleteResponse.ok) {
            deleted.push(link.id);
            console.log(`✅ Link deletado: ${link.id} - ${link.name}`);
          } else {
            const error = await deleteResponse.json();
            errors.push({ id: link.id, error });
            console.log(`❌ Erro ao deletar ${link.id}:`, error);
          }
        } catch (err) {
          errors.push({ id: link.id, error: err.message });
        }
      }

      return res.status(200).json({
        message: `${deleted.length} links deletados`,
        deleted,
        errors,
      });
    }

    // POST - Criar novos payment links com preços atualizados
    if (req.method === 'POST') {
      console.log('➕ Criando novos payment links no Asaas...');

      const successUrl = 'https://www.jardinei.com/pagamento-sucesso';
      const created = [];
      const errors = [];

      for (const [key, plan] of Object.entries(PLANS)) {
        try {
          // Determinar o plano e período para a URL de sucesso
          const [planType, period] = key.split('_');
          const callbackUrl = `${successUrl}?plan=${planType}&value=${plan.value}`;

          const response = await fetch(`${ASAAS_URL}/paymentLinks`, {
            method: 'POST',
            headers: {
              'access_token': asaasToken,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: plan.name,
              description: `Assinatura ${plan.name}`,
              endDate: null, // Sem data de expiração
              value: plan.value,
              billingType: 'UNDEFINED', // Cliente escolhe PIX, cartão ou boleto
              chargeType: 'RECURRENT', // Cobrança recorrente
              dueDateLimitDays: 10,
              subscriptionCycle: plan.cycle,
              maxInstallmentCount: 1,
              notificationEnabled: true,
              callback: {
                successUrl: callbackUrl,
                autoRedirect: true,
              },
            }),
          });

          const data = await response.json();

          if (data.id) {
            created.push({
              id: data.id,
              name: plan.name,
              value: plan.value,
              url: data.url,
              successUrl: callbackUrl,
            });
            console.log(`✅ Link criado: ${plan.name} - R$${plan.value} - ${data.url}`);
          } else {
            errors.push({ plan: key, error: data });
            console.log(`❌ Erro ao criar ${key}:`, data);
          }
        } catch (err) {
          errors.push({ plan: key, error: err.message });
        }
      }

      return res.status(200).json({
        message: `${created.length} links criados`,
        created,
        errors,
        plans: PLANS,
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });

  } catch (error) {
    console.error('Erro:', error);
    return res.status(500).json({ error: error.message });
  }
}
