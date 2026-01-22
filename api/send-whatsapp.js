/**
 * Enviar mensagem WhatsApp via Evolution API
 * POST /api/send-whatsapp
 * Body: { to: "5551999999999", message: "texto", type: "viewed" | "approved" }
 */

const EVOLUTION_URL = process.env.EVOLUTION_URL || 'https://digitalpaisagismo-evolution.cloudfy.live';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'jardinei';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;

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
    const { to, message, clientName, proposalTitle, proposalTotal, type } = req.body;

    if (!to || !type) {
      return res.status(400).json({ error: 'to e type são obrigatórios' });
    }

    // Formatar número (remover caracteres especiais, adicionar 55 se necessário)
    let phoneNumber = to.replace(/\D/g, '');
    if (phoneNumber.length === 11) {
      phoneNumber = '55' + phoneNumber;
    } else if (phoneNumber.length === 10) {
      phoneNumber = '55' + phoneNumber;
    }

    // Montar mensagem baseada no tipo
    let finalMessage = message;

    if (!finalMessage) {
      if (type === 'viewed') {
        finalMessage = `👀 *Proposta Visualizada!*\n\n` +
          `O cliente *${clientName || 'Seu cliente'}* acabou de abrir a proposta:\n` +
          `📋 ${proposalTitle || 'Orçamento'}\n` +
          `💰 ${proposalTotal || ''}\n\n` +
          `_Esse é um bom momento para entrar em contato!_`;
      } else if (type === 'approved') {
        finalMessage = `🎉 *Proposta Aprovada!*\n\n` +
          `O cliente *${clientName || 'Seu cliente'}* aprovou a proposta:\n` +
          `📋 ${proposalTitle || 'Orçamento'}\n` +
          `💰 ${proposalTotal || ''}\n\n` +
          `✅ _Parabéns pelo fechamento!_`;
      } else {
        finalMessage = message || 'Notificação do JARDINEI';
      }
    }

    console.log('Enviando WhatsApp:', { phoneNumber, type });

    // Enviar via Evolution API
    const response = await fetch(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': EVOLUTION_API_KEY,
      },
      body: JSON.stringify({
        number: phoneNumber,
        text: finalMessage,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Erro Evolution API:', data);
      return res.status(400).json({ error: 'Erro ao enviar WhatsApp', details: data });
    }

    console.log('WhatsApp enviado com sucesso:', data);

    return res.status(200).json({
      success: true,
      message: 'WhatsApp enviado com sucesso',
      data,
    });

  } catch (error) {
    console.error('Erro ao enviar WhatsApp:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
