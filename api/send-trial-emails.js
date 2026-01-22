/**
 * API para enviar emails da sequência de trial
 * Chamado pelo cron diariamente
 *
 * Sequência:
 * - Dia 1: Bem-vindo + dicas
 * - Dia 3: Como criar sua primeira proposta
 * - Dia 5: "Faltam 2 dias!" + benefícios Pro
 * - Dia 7: "Trial acabou" + oferta especial
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'JARDINEI <noreply@jardinei.com>';

// Templates de email do trial
const TRIAL_EMAILS = {
  day1_welcome: {
    subject: '🌱 Bem-vindo ao JARDINEI! Seus 7 dias grátis começaram',
    html: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
          <p style="color: #666;">Propostas profissionais para jardineiros</p>
        </div>

        <div style="background: linear-gradient(135deg, #f0fdf4, #ecfdf5); border-radius: 12px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #166534; margin-top: 0;">Bem-vindo, ${data.name}! 🌱</h2>
          <p>Seus <strong>7 dias grátis</strong> do plano Pro começaram!</p>

          <p>Durante o trial você tem acesso a:</p>
          <ul style="color: #166534;">
            <li><strong>Propostas ilimitadas</strong> - Crie quantas quiser</li>
            <li><strong>Sua marca</strong> - Logo e cores nas propostas</li>
            <li><strong>Rastreamento</strong> - Saiba quando o cliente abre</li>
            <li><strong>Aprovação digital</strong> - Cliente aprova pelo celular</li>
          </ul>
        </div>

        <div style="background: #f8fafc; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
          <h3 style="color: #334155; margin-top: 0;">🚀 Comece agora em 3 passos:</h3>
          <ol style="color: #475569;">
            <li><strong>Configure sua empresa</strong> - Adicione logo e dados</li>
            <li><strong>Monte seu catálogo</strong> - Cadastre seus serviços</li>
            <li><strong>Crie sua primeira proposta</strong> - Em menos de 2 minutos!</li>
          </ol>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://www.jardinei.com/propostas/nova" style="background: #16a34a; color: white; padding: 14px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; display: inline-block;">
            Criar Minha Primeira Proposta
          </a>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI - Todos os direitos reservados</p>
        </div>
      </div>
    `,
  },

  day3_tips: {
    subject: '💡 3 dicas para fechar mais orçamentos',
    html: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        </div>

        <div style="margin-bottom: 20px;">
          <h2 style="color: #166534;">Olá ${data.name}! 💡</h2>
          <p>Separamos 3 dicas para você fechar mais orçamentos:</p>
        </div>

        <div style="background: #f0fdf4; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
          <h3 style="color: #166534; margin-top: 0;">1. Responda rápido ⚡</h3>
          <p style="margin-bottom: 0; color: #475569;">Clientes fecham com quem responde primeiro. Com o JARDINEI você cria e envia propostas em minutos.</p>
        </div>

        <div style="background: #f0fdf4; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
          <h3 style="color: #166534; margin-top: 0;">2. Seja profissional 📋</h3>
          <p style="margin-bottom: 0; color: #475569;">Proposta bonita passa confiança. Adicione seu logo, fotos dos serviços e descrições claras.</p>
        </div>

        <div style="background: #f0fdf4; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
          <h3 style="color: #166534; margin-top: 0;">3. Facilite a aprovação ✅</h3>
          <p style="margin-bottom: 0; color: #475569;">Com aprovação digital, o cliente aprova na hora pelo celular. Sem precisar imprimir ou assinar papel.</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://www.jardinei.com/propostas" style="background: #16a34a; color: white; padding: 14px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; display: inline-block;">
            Ver Minhas Propostas
          </a>
        </div>

        <p style="text-align: center; color: #999; font-size: 13px; margin-top: 20px;">
          Faltam <strong>4 dias</strong> do seu trial gratuito
        </p>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI</p>
        </div>
      </div>
    `,
  },

  day5_reminder: {
    subject: '⏰ Faltam 2 dias do seu trial JARDINEI',
    html: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        </div>

        <div style="background: #fffbeb; border-radius: 12px; padding: 24px; margin-bottom: 20px; border: 1px solid #fcd34d;">
          <h2 style="color: #92400e; margin-top: 0;">⏰ ${data.name}, faltam apenas 2 dias!</h2>
          <p>Seu período de teste gratuito termina em <strong>2 dias</strong>.</p>
          <p>Não perca acesso às funcionalidades Pro:</p>
          <ul style="color: #92400e;">
            <li>Propostas ilimitadas</li>
            <li>Sua marca nas propostas</li>
            <li>Rastreamento de visualizações</li>
            <li>Aprovação digital</li>
          </ul>
        </div>

        <div style="background: linear-gradient(135deg, #16a34a, #15803d); border-radius: 12px; padding: 24px; color: white; text-align: center;">
          <h3 style="margin-top: 0;">🎁 Oferta Especial</h3>
          <p style="font-size: 24px; font-weight: bold; margin: 10px 0;">20% OFF</p>
          <p>Use o cupom <strong style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 4px;">BEMVINDO</strong> na primeira assinatura</p>
          <a href="https://www.jardinei.com/upgrade" style="background: white; color: #16a34a; padding: 14px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; display: inline-block; margin-top: 16px;">
            Assinar Agora
          </a>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI</p>
        </div>
      </div>
    `,
  },

  day7_expired: {
    subject: '😢 Seu trial JARDINEI acabou - Última chance!',
    html: (data) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        </div>

        <div style="background: #fef2f2; border-radius: 12px; padding: 24px; margin-bottom: 20px; border: 1px solid #fecaca;">
          <h2 style="color: #991b1b; margin-top: 0;">Seu trial acabou 😢</h2>
          <p>Olá ${data.name},</p>
          <p>Seu período de teste gratuito terminou hoje. Você foi rebaixado para o plano Basic.</p>
          <p><strong>O que você perdeu:</strong></p>
          <ul style="color: #991b1b;">
            <li>❌ Propostas ilimitadas → Agora apenas 3/mês</li>
            <li>❌ Sua marca nas propostas</li>
            <li>❌ Rastreamento de visualizações</li>
            <li>❌ Aprovação digital</li>
          </ul>
        </div>

        <div style="background: linear-gradient(135deg, #16a34a, #15803d); border-radius: 12px; padding: 24px; color: white; text-align: center;">
          <h3 style="margin-top: 0;">🔥 Última Chance - 20% OFF</h3>
          <p>Assine nas próximas 24h e ganhe desconto:</p>
          <p style="font-size: 14px; opacity: 0.9;">Cupom: <strong style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 4px;">BEMVINDO</strong></p>
          <div style="margin-top: 16px;">
            <p style="margin: 5px 0;"><strong>Start:</strong> R$ 49 → <span style="text-decoration: line-through;">R$ 49</span> R$ 39/mês</p>
            <p style="margin: 5px 0;"><strong>Pro:</strong> R$ 99 → <span style="text-decoration: line-through;">R$ 99</span> R$ 79/mês</p>
          </div>
          <a href="https://www.jardinei.com/upgrade" style="background: white; color: #16a34a; padding: 14px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; display: inline-block; margin-top: 16px;">
            Recuperar Acesso Pro
          </a>
        </div>

        <p style="text-align: center; color: #999; font-size: 13px; margin-top: 20px;">
          Sentiremos sua falta! Mas você pode voltar quando quiser.
        </p>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; text-align: center; color: #999; font-size: 12px;">
          <p>© ${new Date().getFullYear()} JARDINEI</p>
        </div>
      </div>
    `,
  },
};

// Função para enviar email via Resend
async function sendEmail(to, subject, html) {
  if (!RESEND_API_KEY) {
    console.log('⚠️ RESEND_API_KEY não configurada');
    return false;
  }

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
        subject,
        html,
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

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = {
    day1: 0,
    day3: 0,
    day5: 0,
    day7: 0,
    errors: [],
  };

  try {
    console.log('📧 Iniciando envio de emails de trial...', now.toISOString());

    // Buscar usuários em trial
    const { data: trialUsers, error } = await supabase
      .from('profiles')
      .select('user_id, full_name, plan_started_at, trial_emails_sent')
      .eq('plan_status', 'trial');

    if (error) {
      throw error;
    }

    console.log(`📋 ${trialUsers?.length || 0} usuários em trial encontrados`);

    for (const user of trialUsers || []) {
      // Buscar email do usuário
      const { data: authUser } = await supabase.auth.admin.getUserById(user.user_id);
      const email = authUser?.user?.email;

      if (!email) continue;

      const trialStart = new Date(user.plan_started_at);
      const daysSinceStart = Math.floor((now.getTime() - trialStart.getTime()) / (1000 * 60 * 60 * 24));
      const emailsSent = user.trial_emails_sent || [];
      const name = user.full_name?.split(' ')[0] || 'Cliente';

      // Dia 1 - Bem-vindo (0-1 dias)
      if (daysSinceStart >= 0 && daysSinceStart <= 1 && !emailsSent.includes('day1')) {
        const template = TRIAL_EMAILS.day1_welcome;
        const sent = await sendEmail(email, template.subject, template.html({ name, email }));
        if (sent) {
          await supabase.from('profiles').update({
            trial_emails_sent: [...emailsSent, 'day1'],
          }).eq('user_id', user.user_id);
          results.day1++;
        }
      }

      // Dia 3 - Dicas
      if (daysSinceStart >= 3 && daysSinceStart <= 4 && !emailsSent.includes('day3')) {
        const template = TRIAL_EMAILS.day3_tips;
        const sent = await sendEmail(email, template.subject, template.html({ name, email }));
        if (sent) {
          await supabase.from('profiles').update({
            trial_emails_sent: [...emailsSent, 'day3'],
          }).eq('user_id', user.user_id);
          results.day3++;
        }
      }

      // Dia 5 - Lembrete (2 dias restantes)
      if (daysSinceStart >= 5 && daysSinceStart <= 6 && !emailsSent.includes('day5')) {
        const template = TRIAL_EMAILS.day5_reminder;
        const sent = await sendEmail(email, template.subject, template.html({ name, email }));
        if (sent) {
          await supabase.from('profiles').update({
            trial_emails_sent: [...emailsSent, 'day5'],
          }).eq('user_id', user.user_id);
          results.day5++;
        }
      }

      // Dia 7 - Trial acabou
      if (daysSinceStart >= 7 && !emailsSent.includes('day7')) {
        const template = TRIAL_EMAILS.day7_expired;
        const sent = await sendEmail(email, template.subject, template.html({ name, email }));
        if (sent) {
          await supabase.from('profiles').update({
            trial_emails_sent: [...emailsSent, 'day7'],
          }).eq('user_id', user.user_id);
          results.day7++;
        }
      }
    }

    console.log('✅ Emails de trial enviados:', results);

    return res.status(200).json({
      success: true,
      timestamp: now.toISOString(),
      results,
    });

  } catch (error) {
    console.error('❌ Erro ao enviar emails de trial:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
