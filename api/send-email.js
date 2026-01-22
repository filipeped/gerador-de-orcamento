/**
 * API para enviar emails via Resend
 * URL: https://www.jardinei.com/api/send-email
 *
 * Para configurar:
 * 1. Crie conta em https://resend.com (grátis)
 * 2. Pegue sua API key
 * 3. Adicione RESEND_API_KEY no Vercel
 */

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'JARDINEI <noreply@jardinei.com>';

// Templates de email
const EMAIL_TEMPLATES = {
  payment_confirmed: (data) => ({
    subject: '🎉 Pagamento Confirmado - JARDINEI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
          <p style="color: #666;">Orçamentos profissionais para jardineiros</p>
        </div>

        <div style="background: #f0fdf4; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #166534; margin-top: 0;">Pagamento Confirmado! 🎉</h2>
          <p>Olá <strong>${data.name}</strong>,</p>
          <p>Seu pagamento foi confirmado com sucesso!</p>

          <div style="background: white; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0;"><strong>Plano:</strong> JARDINEI ${data.planName}</p>
            <p style="margin: 8px 0 0;"><strong>Valor:</strong> R$ ${data.amount.toFixed(2).replace('.', ',')}</p>
          </div>

          <p>Agora você tem acesso a todos os recursos do plano ${data.planName}!</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://www.jardinei.com/dashboard" style="background: #16a34a; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: bold;">
            Acessar Dashboard
          </a>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI - Todos os direitos reservados</p>
          <p>Este email foi enviado para ${data.email}</p>
        </div>
      </div>
    `,
  }),

  payment_overdue: (data) => ({
    subject: '⚠️ Pagamento Pendente - JARDINEI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        </div>

        <div style="background: #fffbeb; border-radius: 12px; padding: 24px; margin-bottom: 20px; border: 1px solid #fcd34d;">
          <h2 style="color: #92400e; margin-top: 0;">Pagamento Pendente ⚠️</h2>
          <p>Olá <strong>${data.name}</strong>,</p>
          <p>Identificamos que seu pagamento de <strong>R$ ${data.amount.toFixed(2).replace('.', ',')}</strong> está pendente.</p>
          <p>Para não perder acesso ao seu plano, regularize o pagamento o mais rápido possível.</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://www.jardinei.com/upgrade" style="background: #f59e0b; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: bold;">
            Regularizar Pagamento
          </a>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI</p>
        </div>
      </div>
    `,
  }),

  welcome_trial: (data) => ({
    subject: '🎁 Bem-vindo ao JARDINEI - 7 dias grátis!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        </div>

        <div style="background: linear-gradient(135deg, #f0fdf4, #ecfdf5); border-radius: 12px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #166534; margin-top: 0;">Bem-vindo ao JARDINEI! 🎁</h2>
          <p>Olá <strong>${data.name}</strong>,</p>
          <p>Você ganhou <strong>7 dias grátis</strong> do plano Pro!</p>

          <ul style="color: #166534;">
            <li>Propostas ilimitadas</li>
            <li>Sua marca nas propostas</li>
            <li>Veja quando o cliente abre</li>
            <li>Aprovação digital</li>
          </ul>

          <p>Aproveite para criar suas primeiras propostas e fechar mais orçamentos!</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://www.jardinei.com/propostas" style="background: #16a34a; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: bold;">
            Criar Primeira Proposta
          </a>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI</p>
        </div>
      </div>
    `,
  }),
};

// Função para enviar email
async function sendEmail(to, template, data) {
  if (!RESEND_API_KEY) {
    console.log('⚠️ RESEND_API_KEY não configurada - email não enviado');
    return false;
  }

  const emailContent = EMAIL_TEMPLATES[template](data);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [to],
        subject: emailContent.subject,
        html: emailContent.html,
      }),
    });

    if (response.ok) {
      console.log('📧 Email enviado para:', to);
      return true;
    } else {
      const error = await response.json();
      console.error('Erro ao enviar email:', error);
      return false;
    }
  } catch (error) {
    console.error('Erro ao enviar email:', error);
    return false;
  }
}

// API Handler
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, template, data } = req.body;

  if (!to || !template) {
    return res.status(400).json({ error: 'to e template são obrigatórios' });
  }

  if (!EMAIL_TEMPLATES[template]) {
    return res.status(400).json({ error: 'Template inválido' });
  }

  const success = await sendEmail(to, template, data);

  return res.status(200).json({ success });
}

// Export para usar no webhook
export { sendEmail };
