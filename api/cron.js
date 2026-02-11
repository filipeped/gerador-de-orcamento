/**
 * API unificada de cron jobs
 * GET/POST /api/cron?job=check-plans|recurring|monthly-report|proposal-reminders|reengagement
 *
 * Configurar no vercel.json:
 * - /api/cron?job=check-plans → 0 8 * * * (diário 8h)
 * - /api/cron?job=proposal-reminders → 0 10 * * * (diário 10h)
 * - /api/cron?job=reengagement → 0 11 * * * (diário 11h)
 * - /api/cron?job=recurring → 0 7 1 * * (dia 1 do mês)
 * - /api/cron?job=monthly-report → 0 10 1 * * (dia 1 do mês)
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'JARDINEI <noreply@jardinei.com>';
// 🚫 KILL SWITCH: WhatsApp transacional desativado (propostas, lembretes, etc.)
const WHATSAPP_DISABLED = true;

const EVOLUTION_URL = process.env.EVOLUTION_URL || 'https://digitalpaisagismo-evolution.cloudfy.live';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'jardinei';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;

// 📢 Instância separada para mensagens promocionais (cupons, ofertas)
const EVOLUTION_PROMO_INSTANCE = process.env.EVOLUTION_PROMO_INSTANCE || 'Jardinei Promoção';
const EVOLUTION_PROMO_API_KEY = process.env.EVOLUTION_PROMO_API_KEY || EVOLUTION_API_KEY;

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
  if (WHATSAPP_DISABLED) {
    console.log('⏸️ WhatsApp desativado (kill switch). Msg não enviada para:', phone);
    return false;
  }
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

// 📢 WhatsApp promocional - instância separada, SEM kill switch
async function sendWhatsAppPromo(phone, message) {
  if (!EVOLUTION_PROMO_API_KEY || !phone) return false;
  try {
    let phoneNumber = phone.replace(/\D/g, '');
    if (phoneNumber.length === 11) phoneNumber = '55' + phoneNumber;
    if (phoneNumber.length < 12) return false;
    const response = await fetch(`${EVOLUTION_URL}/message/sendText/${encodeURIComponent(EVOLUTION_PROMO_INSTANCE)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': EVOLUTION_PROMO_API_KEY },
      body: JSON.stringify({ number: phoneNumber, text: message }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// 5 variações de mensagem VOLTA15 para evitar block do Meta
function getVolta15Message(nome) {
  const msgs = [
    `Oi ${nome}! Seu teste do JARDINEI acabou e consegui liberar 15% OFF pra voce, mas so vale ate hoje.\n\nUsa o cupom VOLTA15 aqui: jardinei.com/upgrade?cupom=VOLTA15\n\nDepois de hoje o desconto expira!`,

    `${nome}, tudo bem? Vi que seu teste terminou. Liberei um desconto de 15% pra voce mas ele expira hoje.\n\nAcessa agora: jardinei.com/upgrade?cupom=VOLTA15\n\nAmanha esse cupom nao funciona mais.`,

    `E ai ${nome}! Seu teste gratis terminou, mas hoje ainda da tempo de garantir 15% OFF.\n\nCupom: VOLTA15 (expira hoje)\n\nAcessa: jardinei.com/upgrade?cupom=VOLTA15\n\nSe nao usar hoje, perdi o desconto.`,

    `Oi ${nome}, passando rapido porque seu desconto de 15% expira hoje.\n\nSeu teste acabou mas o link abaixo ja aplica o cupom automatico:\n\njardinei.com/upgrade?cupom=VOLTA15\n\nSo vale ate meia-noite!`,

    `${nome}! Consegui segurar um cupom de 15% pra voce, mas so consigo manter ate hoje.\n\nSeu teste acabou e esse e o melhor momento pra assinar:\n\njardinei.com/upgrade?cupom=VOLTA15\n\nAmanha volta pro preco normal.`,
  ];
  return msgs[Math.floor(Math.random() * msgs.length)];
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verificar autenticação do cron (OBRIGATÓRIO em produção)
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error('Cron rejeitado: token inválido');
      return res.status(401).json({ error: 'Unauthorized' });
    }
  } else if (process.env.VERCEL_ENV === 'production') {
    console.error('❌ CRON_SECRET não configurado em produção!');
    return res.status(500).json({ error: 'CRON_SECRET not configured' });
  }

  const { job } = req.query;

  try {
    switch (job) {
      case 'check-plans':
        return await checkPlans(req, res);
      case 'proposal-reminders':
        return await sendProposalReminders(req, res);
      case 'reengagement':
        return await sendReengagement(req, res);
      case 'recurring':
        return await processRecurring(req, res);
      case 'monthly-report':
        return await sendMonthlyReport(req, res);
      default:
        return res.status(400).json({ error: 'Job inválido. Use: check-plans, proposal-reminders, reengagement, recurring, monthly-report' });
    }
  } catch (error) {
    console.error('Erro no cron:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}

// ========== CHECK PLANS ==========
// Fluxo SEM trial:
// - Usuário novo: Grátis (grátis pra sempre, 5 propostas/mês)
// - Pagou: Mensal (R$97) ou Anual (R$804)
// - Atrasou: Overdue (7 dias de carência)
// - Não pagou em 7 dias: Volta pro Grátis
async function checkPlans(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = { plansExpired: 0, overdueDowngraded: 0, reminders: 0 };

  // Planos pagos expirados → muda para overdue (7 dias de carência)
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

  // Overdue há mais de 7 dias → volta pro Grátis
  const fourteenDaysAgo = new Date(now);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 7);
  const { data: overdueUsers } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone')
    .eq('plan_status', 'overdue')
    .lt('plan_overdue_since', fourteenDaysAgo.toISOString());

  for (const user of overdueUsers || []) {
    await supabase.from('profiles').update({
      plan: 'free', plan_status: 'active', plan_overdue_since: null, updated_at: now.toISOString(),
    }).eq('user_id', user.user_id);

    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'plan_downgraded',
      title: 'Plano alterado para Grátis',
      message: 'Voce agora tem 5 propostas/mes gratis. Assine Mensal ou Anual para mais!',
      read: false,
    });

    if (user.phone) {
      const nome = user.full_name?.split(' ')[0] || 'Cliente';
      const msg = getVolta15Message(nome);
      await sendWhatsAppPromo(user.phone, msg);
    }
    results.overdueDowngraded++;
  }

  // Lembretes de renovação (3 dias antes de expirar) - apenas planos pagos
  const threeDays = new Date(now);
  threeDays.setDate(threeDays.getDate() + 3);
  const { data: expiringSoon } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, plan')
    .eq('plan_status', 'active')
    .in('plan', ['essential', 'pro'])
    .gte('plan_expires_at', new Date(threeDays.setHours(0,0,0,0)).toISOString())
    .lte('plan_expires_at', new Date(threeDays.setHours(23,59,59,999)).toISOString());

  for (const user of expiringSoon || []) {
    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'plan_expiring_soon',
      title: 'Plano expira em 3 dias',
      message: 'Renove para continuar usando todos os recursos!',
      read: false,
    });

    // 📱 Enviar WhatsApp de lembrete
    if (user.phone) {
      const nome = user.full_name?.split(' ')[0] || 'Cliente';
      const planoNome = user.plan === 'pro' ? 'Anual' : 'Mensal';
      const msg = `⏰ *Seu plano expira em 3 dias*

Olá ${nome}!

Seu plano *JARDINEI ${planoNome}* expira em 3 dias.

Renove agora para continuar com:
• Propostas ilimitadas
• Sua marca nos orçamentos
• Notificações em tempo real

👉 jardinei.com/configuracoes?tab=billing

— JARDINEI`;
      await sendWhatsApp(user.phone, msg);
    }
    results.reminders++;
  }

  // 🎁 CUPOM DE CONVERSÃO - Trial no 2º dia (faltando 1 dia para acabar os 3 dias)
  // Objetivo: Converter usuários FREE em clientes pagantes
  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const threeDaysAgo = new Date(now);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  const { data: trialEnding } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, created_at')
    .eq('plan', 'free')
    .gte('created_at', new Date(threeDaysAgo.setHours(0,0,0,0)).toISOString())
    .lte('created_at', new Date(twoDaysAgo.setHours(23,59,59,999)).toISOString());

  for (const user of trialEnding || []) {
    // Verificar se já enviou cupom para este usuário
    const { data: existingNotif } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', user.user_id)
      .eq('type', 'trial_ending_coupon')
      .single();

    if (existingNotif) continue; // Já enviou

    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'trial_ending_coupon',
      title: '🎁 Seu teste grátis está acabando!',
      message: 'Falta 1 dia! Use FICA10 e ganhe 10% OFF para continuar.',
      read: false,
    });

    // 📱 Enviar WhatsApp com cupom
    if (user.phone) {
      const nome = user.full_name?.split(' ')[0] || 'Cliente';
      const msg = `🎁 *Oferta especial pra você!*

Olá ${nome}!

Seu *teste grátis* do JARDINEI acaba *AMANHÃ*!

Você já criou propostas profissionais e viu como funciona. Agora é hora de dar o próximo passo!

🏷️ *10% de desconto* já aplicado no link:

👉 jardinei.com/upgrade?cupom=FICA10

Assine agora e continue fechando mais orçamentos!

— JARDINEI`;
      await sendWhatsApp(user.phone, msg);
    }
    results.trialCoupons = (results.trialCoupons || 0) + 1;
  }

  // 🎁 CUPOM VOLTA15 - Trial acabou há 1 dia (4º dia desde cadastro)
  // Para quem não converteu no FICA10
  const fourDaysAgo = new Date(now);
  fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
  const fiveDaysAgo = new Date(now);
  fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

  const { data: trialExpired } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, created_at')
    .eq('plan', 'free')
    .gte('created_at', new Date(fiveDaysAgo.setHours(0,0,0,0)).toISOString())
    .lte('created_at', new Date(fourDaysAgo.setHours(23,59,59,999)).toISOString());

  for (const user of trialExpired || []) {
    // Verificar se já enviou este cupom
    const { data: existingNotif } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', user.user_id)
      .eq('type', 'trial_expired_coupon')
      .single();

    if (existingNotif) continue;

    await supabase.from('notifications').insert({
      user_id: user.user_id, type: 'trial_expired_coupon',
      title: '🎁 Última chance: 15% OFF!',
      message: 'Seu teste acabou, mas temos uma oferta especial pra você!',
      read: false,
    });

    if (user.phone) {
      const nome = user.full_name?.split(' ')[0] || 'Cliente';
      const msg = getVolta15Message(nome);
      await sendWhatsAppPromo(user.phone, msg);
    }
    results.trialExpiredCoupons = (results.trialExpiredCoupons || 0) + 1;
  }

  return res.status(200).json({ success: true, job: 'check-plans', results });
}

// ========== PROPOSAL REMINDERS ==========
// 1. Propostas enviadas há 3+ dias sem visualização
// 2. Propostas visualizadas há 3+ dias sem aprovação
async function sendProposalReminders(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = { notViewed: 0, notApproved: 0, skipped: 0 };

  const threeDaysAgo = new Date(now);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  const fourDaysAgo = new Date(now);
  fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

  // 1. Propostas NÃO VISUALIZADAS há 3 dias
  const { data: notViewedProposals } = await supabase
    .from('proposals')
    .select('id, user_id, client_name, title, total, sent_at, short_id')
    .eq('status', 'sent')
    .gte('sent_at', fourDaysAgo.toISOString())
    .lte('sent_at', threeDaysAgo.toISOString());

  for (const proposal of notViewedProposals || []) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('user_id', proposal.user_id)
      .single();

    if (!profile?.phone) {
      results.skipped++;
      continue;
    }

    const nome = profile.full_name?.split(' ')[0] || 'Cliente';
    const totalFormatted = formatCurrency(proposal.total || 0);
    const proposalLink = proposal.short_id ? `jardinei.com/p/${proposal.short_id}` : 'jardinei.com/propostas';

    const msg = `📋 *Proposta aguardando resposta*

Olá ${nome},

Sua proposta para *${proposal.client_name}* foi enviada há 3 dias e ainda não foi visualizada.

📋 *${proposal.title}*
💰 ${totalFormatted}

💡 *Dica:* Envie novamente o link ou ligue para o cliente!

👉 Ver: ${proposalLink}

— JARDINEI`;

    const sent = await sendWhatsApp(profile.phone, msg);
    if (sent) {
      results.notViewed++;
      await supabase.from('notifications').insert({
        user_id: proposal.user_id,
        type: 'proposal_reminder',
        title: 'Proposta sem visualização',
        message: `Sua proposta para ${proposal.client_name} ainda não foi visualizada.`,
        metadata: { proposal_id: proposal.id },
        read: false,
      });
    } else {
      results.skipped++;
    }
  }

  // 2. Propostas VISUALIZADAS mas NÃO APROVADAS há 3 dias
  const { data: viewedNotApproved } = await supabase
    .from('proposals')
    .select('id, user_id, client_name, title, total, viewed_at, short_id')
    .eq('status', 'viewed')
    .gte('viewed_at', fourDaysAgo.toISOString())
    .lte('viewed_at', threeDaysAgo.toISOString());

  for (const proposal of viewedNotApproved || []) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('user_id', proposal.user_id)
      .single();

    if (!profile?.phone) {
      results.skipped++;
      continue;
    }

    const nome = profile.full_name?.split(' ')[0] || 'Cliente';
    const totalFormatted = formatCurrency(proposal.total || 0);
    const proposalLink = proposal.short_id ? `jardinei.com/p/${proposal.short_id}` : 'jardinei.com/propostas';

    const msg = `👀 *Cliente viu, mas não respondeu*

Olá ${nome},

*${proposal.client_name}* visualizou sua proposta há 3 dias, mas ainda não aprovou.

📋 *${proposal.title}*
💰 ${totalFormatted}

💡 *Dica:* Esse é o momento de ligar e tirar dúvidas! Clientes que visualizam têm alto interesse.

📞 Entre em contato hoje!

👉 Ver: ${proposalLink}

— JARDINEI`;

    const sent = await sendWhatsApp(profile.phone, msg);
    if (sent) {
      results.notApproved++;
      await supabase.from('notifications').insert({
        user_id: proposal.user_id,
        type: 'proposal_pending_approval',
        title: 'Cliente viu, aguardando resposta',
        message: `${proposal.client_name} visualizou sua proposta mas ainda não aprovou.`,
        metadata: { proposal_id: proposal.id },
        read: false,
      });
    } else {
      results.skipped++;
    }
  }

  return res.status(200).json({ success: true, job: 'proposal-reminders', results });
}

// ========== REENGAGEMENT ==========
// Usuários inativos há 14+ dias
async function sendReengagement(req, res) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = { inactive: 0, skipped: 0 };

  // Propostas expiradas - apenas atualizar status, sem enviar WhatsApp
  const { data: expiredProposals } = await supabase
    .from('proposals')
    .select('id')
    .in('status', ['sent', 'viewed'])
    .lt('valid_until', now.toISOString());

  for (const proposal of expiredProposals || []) {
    await supabase.from('proposals').update({ status: 'expired' }).eq('id', proposal.id);
  }

  // Usuários inativos (última proposta há 14+ dias)
  const fourteenDaysAgo = new Date(now);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  // Buscar usuários que têm propostas mas nenhuma nos últimos 14 dias
  const { data: activeUsers } = await supabase
    .from('proposals')
    .select('user_id')
    .gte('created_at', fourteenDaysAgo.toISOString());

  const activeUserIds = [...new Set((activeUsers || []).map(p => p.user_id))];

  // Buscar usuários com propostas antigas que não estão ativos
  const { data: inactiveUsers } = await supabase
    .from('profiles')
    .select('user_id, full_name, phone, last_reengagement_at')
    .not('user_id', 'in', `(${activeUserIds.length > 0 ? activeUserIds.map(id => `"${id}"`).join(',') : '""'})`)
    .not('phone', 'is', null);

  for (const user of inactiveUsers || []) {
    // Verificar se já enviou reengagement nos últimos 14 dias
    if (user.last_reengagement_at) {
      const lastSent = new Date(user.last_reengagement_at);
      if (now.getTime() - lastSent.getTime() < 14 * 24 * 60 * 60 * 1000) {
        results.skipped++;
        continue;
      }
    }

    // Verificar se usuário tem pelo menos 1 proposta (não é totalmente novo)
    const { count } = await supabase
      .from('proposals')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.user_id);

    if (!count || count === 0) {
      results.skipped++;
      continue;
    }

    const nome = user.full_name?.split(' ')[0] || 'Cliente';

    const msg = `👋 *Sentimos sua falta!*

Olá ${nome}!

Faz tempo que você não cria um orçamento no JARDINEI.

Seus clientes estão esperando propostas profissionais! 📋

👉 Crie uma proposta agora:
jardinei.com/propostas/nova

— JARDINEI`;

    const sent = await sendWhatsApp(user.phone, msg);
    if (sent) {
      results.inactive++;
      // Atualizar última data de reengagement
      await supabase.from('profiles').update({ last_reengagement_at: now.toISOString() }).eq('user_id', user.user_id);
    }
  }

  return res.status(200).json({ success: true, job: 'reengagement', results });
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
