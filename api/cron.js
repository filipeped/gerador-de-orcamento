/**
 * API unificada de cron jobs
 * GET/POST /api/cron?job=check-plans|trial-emails|recurring|monthly-report
 *
 * Configurar no vercel.json:
 * - /api/cron?job=check-plans → 0 8 * * * (diário 8h)
 * - /api/cron?job=trial-emails → 0 9 * * * (diário 9h)
 * - /api/cron?job=recurring → 0 7 1 * * (dia 1 do mês)
 * - /api/cron?job=monthly-report → 0 10 1 * * (dia 1 do mês)
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'JARDINEI <noreply@jardinei.com>';
const EVOLUTION_URL = process.env.EVOLUTION_URL || 'https://digitalpaisagismo-evolution.cloudfy.live';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'jardinei';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;

// ========== HELPERS ==========

async function sendEmail(to, subject, html) {
  if (!RESEND_API_KEY) return false;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function sendWhatsApp(phone, message) {
  if (!EVOLUTION_API_KEY || !phone) return false;
  try {
    let phoneNumber = phone.replace(/\D/g, '');
    if (phoneNumber.length === 11) phoneNumber = '55' + phoneNumber;
    if (phoneNumber.length < 12) return false;
    const response = await fetch(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': EVOLUTION_API_KEY },
      body: JSON.stringify({ number: phoneNumber, text: message }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { job } = req.query;

  try {
    switch (job) {
      case 'check-plans':
        return await checkPlans(req, res);
      case 'trial-emails':
        return await sendTrialEmails(req, res);
      case 'recurring':
        return await processRecurring(req, res);
      case 'monthly-report':
        return await sendMonthlyReport(req, res);
      default:
        return res.status(400).json({ error: 'Job inválido. Use: check-plans, trial-emails, recurring, monthly-report' });
    }
  } catch (error) {
    console.error('Erro no cron:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}

// ========== CHECK PLANS ==========
async function checkPlans(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = { trialsExpired: 0, plansExpired: 0, reminders: 0 };

  // Trials expirados (usuarios antigos) - volta pro Basic
  const { data: expiredTrials } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone')
    .eq('plan_status', 'trial')
    .lt('plan_expires_at', now.toISOString());

  for (const user of expiredTrials || []) {
    await supabase.from('profiles').update({
      plan: 'free', plan_status: 'active', updated_at: now.toISOString(), // Volta pro Basic ATIVO
    }).eq('user_id', user.user_id);

    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'trial_expired',
      title: 'Plano alterado para Basic',
      message: 'Voce agora tem 5 propostas/mes gratis. Assine Start ou ProMax para mais!',
      read: false,
    });

    if (user.phone) {
      await sendWhatsApp(user.phone, `📋 *Plano alterado para Basic*\n\nOla ${user.full_name?.split(' ')[0]}!\n\nVoce agora tem 5 propostas/mes gratis.\n\nQuer mais? 👉 jardinei.com/upgrade`);
    }
    results.trialsExpired++;
  }

  // Planos pagos expirados
  const { data: expiredPlans } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, plan')
    .eq('plan_status', 'active')
    .in('plan', ['essential', 'pro'])
    .lt('plan_expires_at', now.toISOString());

  for (const user of expiredPlans || []) {
    await supabase.from('profiles').update({
      plan_status: 'overdue', plan_overdue_since: now.toISOString(), updated_at: now.toISOString(),
    }).eq('user_id', user.user_id);
    results.plansExpired++;
  }

  // Lembretes (3 dias antes)
  const threeDays = new Date(now);
  threeDays.setDate(threeDays.getDate() + 3);
  const { data: expiringSoon } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, plan')
    .in('plan_status', ['active', 'trial'])
    .gte('plan_expires_at', new Date(threeDays.setHours(0,0,0,0)).toISOString())
    .lte('plan_expires_at', new Date(threeDays.setHours(23,59,59,999)).toISOString());

  for (const user of expiringSoon || []) {
    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'plan_expiring_soon',
      title: 'Plano expira em 3 dias ⏰',
      message: 'Renove para continuar usando!',
      read: false,
    });
    results.reminders++;
  }

  return res.status(200).json({ success: true, job: 'check-plans', results });
}

// ========== TRIAL EMAILS ==========
async function sendTrialEmails(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = { day1: 0, day3: 0, day5: 0, day7: 0 };

  const { data: trialUsers } = await supabase
    .from('profiles')
    .select('user_id, full_name, plan_started_at, trial_emails_sent')
    .eq('plan_status', 'trial');

  for (const user of trialUsers || []) {
    const { data: authUser } = await supabase.auth.admin.getUserById(user.user_id);
    const email = authUser?.user?.email;
    if (!email) continue;

    const daysSinceStart = Math.floor((now.getTime() - new Date(user.plan_started_at).getTime()) / (1000 * 60 * 60 * 24));
    const emailsSent = user.trial_emails_sent || [];
    const name = user.full_name?.split(' ')[0] || 'Cliente';

    // Day 1
    if (daysSinceStart <= 1 && !emailsSent.includes('day1')) {
      const sent = await sendEmail(email, '🌱 Bem-vindo ao JARDINEI!', getTrialEmailHtml('day1', name));
      if (sent) {
        await supabase.from('profiles').update({ trial_emails_sent: [...emailsSent, 'day1'] }).eq('user_id', user.user_id);
        results.day1++;
      }
    }
    // Day 3
    if (daysSinceStart >= 3 && daysSinceStart <= 4 && !emailsSent.includes('day3')) {
      const sent = await sendEmail(email, '💡 3 dicas para fechar mais orçamentos', getTrialEmailHtml('day3', name));
      if (sent) {
        await supabase.from('profiles').update({ trial_emails_sent: [...emailsSent, 'day3'] }).eq('user_id', user.user_id);
        results.day3++;
      }
    }
    // Day 5
    if (daysSinceStart >= 5 && daysSinceStart <= 6 && !emailsSent.includes('day5')) {
      const sent = await sendEmail(email, '⏰ Faltam 2 dias do seu trial', getTrialEmailHtml('day5', name));
      if (sent) {
        await supabase.from('profiles').update({ trial_emails_sent: [...emailsSent, 'day5'] }).eq('user_id', user.user_id);
        results.day5++;
      }
    }
    // Day 7
    if (daysSinceStart >= 7 && !emailsSent.includes('day7')) {
      const sent = await sendEmail(email, '😢 Seu trial acabou', getTrialEmailHtml('day7', name));
      if (sent) {
        await supabase.from('profiles').update({ trial_emails_sent: [...emailsSent, 'day7'] }).eq('user_id', user.user_id);
        results.day7++;
      }
    }
  }

  return res.status(200).json({ success: true, job: 'trial-emails', results });
}

function getTrialEmailHtml(day, name) {
  const baseStyle = 'font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;';
  const btnStyle = 'background:#16a34a;color:white;padding:14px 28px;border-radius:25px;text-decoration:none;font-weight:bold;display:inline-block;';

  if (day === 'day1') {
    return `<div style="${baseStyle}"><h2 style="color:#16a34a">Bem-vindo, ${name}! 🌱</h2><p>Seus 7 dias grátis começaram!</p><p>Durante o trial você tem propostas ilimitadas, sua marca nas propostas, e aprovação digital.</p><a href="https://www.jardinei.com/propostas/nova" style="${btnStyle}">Criar Primeira Proposta</a></div>`;
  }
  if (day === 'day3') {
    return `<div style="${baseStyle}"><h2 style="color:#16a34a">Olá ${name}! 💡</h2><p>3 dicas para fechar mais orçamentos:</p><ol><li>Responda rápido</li><li>Seja profissional</li><li>Facilite a aprovação</li></ol><a href="https://www.jardinei.com/propostas" style="${btnStyle}">Ver Propostas</a></div>`;
  }
  if (day === 'day5') {
    return `<div style="${baseStyle}"><h2 style="color:#92400e">⏰ ${name}, faltam 2 dias!</h2><p>Seu trial termina em breve. Use o cupom <b>BEMVINDO</b> para 20% OFF!</p><a href="https://www.jardinei.com/upgrade" style="${btnStyle}">Assinar Agora</a></div>`;
  }
  if (day === 'day7') {
    return `<div style="${baseStyle}"><h2 style="color:#991b1b">Seu trial acabou 😢</h2><p>Olá ${name}, você foi rebaixado para o plano gratuito.</p><p>Use <b>BEMVINDO</b> para 20% OFF e recupere o acesso Pro!</p><a href="https://www.jardinei.com/upgrade" style="${btnStyle}">Recuperar Acesso</a></div>`;
  }
  return '';
}

// ========== RECURRING PROPOSALS ==========
async function processRecurring(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const results = { processed: 0, created: 0 };

  const { data: recurring } = await supabase
    .from('proposals')
    .select('*')
    .eq('is_recurring', true)
    .eq('status', 'approved')
    .lte('next_recurrence_date', today);

  for (const proposal of recurring || []) {
    results.processed++;

    let nextDate = new Date(proposal.next_recurrence_date);
    if (proposal.recurring_frequency === 'quarterly') nextDate.setMonth(nextDate.getMonth() + 3);
    else if (proposal.recurring_frequency === 'yearly') nextDate.setFullYear(nextDate.getFullYear() + 1);
    else nextDate.setMonth(nextDate.getMonth() + 1);

    const validUntil = new Date(now);
    validUntil.setDate(validUntil.getDate() + 7);

    const shortId = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: created } = await supabase.from('proposals').insert({
      user_id: proposal.user_id,
      short_id: shortId,
      client_name: proposal.client_name,
      client_phone: proposal.client_phone,
      client_email: proposal.client_email,
      title: proposal.title,
      service_type: proposal.service_type,
      total: proposal.total,
      notes: proposal.notes,
      status: 'draft',
      valid_until: validUntil.toISOString(),
      is_recurring: false,
      parent_proposal_id: proposal.id,
    }).select('id').single();

    if (created) {
      await supabase.from('proposals').update({ next_recurrence_date: nextDate.toISOString().split('T')[0] }).eq('id', proposal.id);
      await supabase.from('notifications').insert({
        user_id: proposal.user_id, type: 'recurring_proposal',
        title: 'Nova proposta recorrente 🔄',
        message: `Proposta para ${proposal.client_name} criada automaticamente!`,
        read: false,
      });
      results.created++;
    }
  }

  return res.status(200).json({ success: true, job: 'recurring', results });
}

// ========== MONTHLY REPORT ==========
async function sendMonthlyReport(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const results = { sent: 0, skipped: 0 };

  const { data: users } = await supabase.from('profiles').select('user_id, full_name').or('plan.neq.free,plan.is.null');

  for (const user of users || []) {
    const { data: authUser } = await supabase.auth.admin.getUserById(user.user_id);
    const email = authUser?.user?.email;
    if (!email) { results.skipped++; continue; }

    const { data: proposals } = await supabase
      .from('proposals')
      .select('client_name, total, status')
      .eq('user_id', user.user_id)
      .gte('created_at', lastMonth.toISOString())
      .lte('created_at', lastMonthEnd.toISOString());

    if (!proposals?.length) { results.skipped++; continue; }

    const approved = proposals.filter(p => p.status === 'approved');
    const revenue = approved.reduce((s, p) => s + (p.total || 0), 0);
    const rate = Math.round((approved.length / proposals.length) * 100);
    const name = user.full_name?.split(' ')[0] || 'Cliente';
    const month = monthNames[lastMonth.getMonth()];

    const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <h2 style="color:#16a34a">📊 Relatório de ${month}</h2>
      <p>Olá ${name}!</p>
      <div style="background:#f0fdf4;padding:20px;border-radius:12px;margin:20px 0;">
        <p><b>Faturamento:</b> ${formatCurrency(revenue)}</p>
        <p><b>Propostas:</b> ${proposals.length} criadas, ${approved.length} aprovadas</p>
        <p><b>Conversão:</b> ${rate}%</p>
      </div>
      <a href="https://www.jardinei.com/propostas" style="background:#16a34a;color:white;padding:14px 28px;border-radius:25px;text-decoration:none;display:inline-block;">Ver Propostas</a>
    </div>`;

    const sent = await sendEmail(email, `📊 Relatório de ${month} - ${formatCurrency(revenue)}`, html);
    if (sent) results.sent++;
  }

  return res.status(200).json({ success: true, job: 'monthly-report', results });
}
