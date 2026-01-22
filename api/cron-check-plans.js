/**
 * Cron Job para verificar planos expirados
 * URL: https://www.jardinei.com/api/cron-check-plans
 *
 * Configurar no Vercel Cron ou serviço externo para rodar diariamente
 * vercel.json: { "crons": [{ "path": "/api/cron-check-plans", "schedule": "0 8 * * *" }] }
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Chave secreta para proteger o cron (opcional mas recomendado)
const CRON_SECRET = process.env.CRON_SECRET;

// Configuração do Evolution API (WhatsApp)
const EVOLUTION_URL = process.env.EVOLUTION_URL || 'https://digitalpaisagismo-evolution.cloudfy.live';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'jardinei';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;

// Enviar mensagem WhatsApp
async function sendWhatsAppMessage(phone, message) {
  if (!EVOLUTION_API_KEY || !phone) return false;

  try {
    let phoneNumber = phone.replace(/\D/g, '');
    if (phoneNumber.length === 11) phoneNumber = '55' + phoneNumber;
    if (phoneNumber.length < 12) return false;

    const response = await fetch(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': EVOLUTION_API_KEY,
      },
      body: JSON.stringify({
        number: phoneNumber,
        text: message,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Erro ao enviar WhatsApp:', error);
    return false;
  }
}

export default async function handler(req, res) {
  // Verificar método
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verificar chave secreta (se configurada)
  if (CRON_SECRET) {
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const results = {
    trialsExpired: 0,
    plansExpired: 0,
    reminders3Days: 0,
    reminders7Days: 0,
    errors: [],
  };

  try {
    console.log('🕐 Iniciando verificação de planos...', now.toISOString());

    // ============================================
    // 1. TRIALS EXPIRADOS → Rebaixar para FREE
    // ============================================
    const { data: expiredTrials, error: trialsError } = await supabase
      .from('profiles')
      .select('user_id, full_name, phone, plan_expires_at')
      .eq('plan_status', 'trial')
      .lt('plan_expires_at', now.toISOString());

    if (trialsError) {
      results.errors.push(`Erro ao buscar trials: ${trialsError.message}`);
    } else if (expiredTrials?.length > 0) {
      console.log(`📋 ${expiredTrials.length} trials expirados encontrados`);

      for (const user of expiredTrials) {
        // Rebaixar para free
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            plan: 'free',
            plan_status: 'expired',
            updated_at: now.toISOString(),
          })
          .eq('user_id', user.user_id);

        if (updateError) {
          results.errors.push(`Erro ao rebaixar ${user.user_id}: ${updateError.message}`);
        } else {
          results.trialsExpired++;

          // Criar notificação
          await supabase.from('notifications').insert({
            user_id: user.user_id,
            type: 'trial_expired',
            title: 'Período de teste encerrado',
            message: 'Seu período de teste gratuito acabou. Assine agora para continuar usando todos os recursos!',
            metadata: {},
            read: false,
          });

          // Enviar WhatsApp
          if (user.phone) {
            const msg = `⏰ *Período de Teste Encerrado*\n\nOlá ${user.full_name?.split(' ')[0] || 'Cliente'}!\n\nSeu período de teste do JARDINEI acabou.\n\nAssine agora e continue criando propostas profissionais!\n\n👉 jardinei.com/upgrade`;
            await sendWhatsAppMessage(user.phone, msg);
          }
        }
      }
    }

    // ============================================
    // 2. PLANOS PAGOS EXPIRADOS → Marcar OVERDUE
    // ============================================
    const { data: expiredPlans, error: plansError } = await supabase
      .from('profiles')
      .select('user_id, full_name, phone, plan, plan_expires_at')
      .eq('plan_status', 'active')
      .in('plan', ['essential', 'pro'])
      .lt('plan_expires_at', now.toISOString());

    if (plansError) {
      results.errors.push(`Erro ao buscar planos expirados: ${plansError.message}`);
    } else if (expiredPlans?.length > 0) {
      console.log(`📋 ${expiredPlans.length} planos pagos expirados encontrados`);

      for (const user of expiredPlans) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            plan_status: 'overdue',
            plan_overdue_since: now.toISOString(),
            updated_at: now.toISOString(),
          })
          .eq('user_id', user.user_id);

        if (updateError) {
          results.errors.push(`Erro ao marcar overdue ${user.user_id}: ${updateError.message}`);
        } else {
          results.plansExpired++;

          // Criar notificação
          const planName = user.plan === 'pro' ? 'Pro' : 'Start';
          await supabase.from('notifications').insert({
            user_id: user.user_id,
            type: 'plan_expired',
            title: 'Plano expirado ⚠️',
            message: `Seu plano ${planName} expirou. Renove para continuar usando todos os recursos.`,
            metadata: { plan: user.plan },
            read: false,
          });

          // Enviar WhatsApp
          if (user.phone) {
            const msg = `⚠️ *Plano Expirado*\n\nOlá ${user.full_name?.split(' ')[0] || 'Cliente'}!\n\nSeu plano JARDINEI ${planName} expirou.\n\nRenove agora para não perder acesso!\n\n👉 jardinei.com/upgrade`;
            await sendWhatsAppMessage(user.phone, msg);
          }
        }
      }
    }

    // ============================================
    // 3. LEMBRETE 3 DIAS ANTES DO VENCIMENTO
    // ============================================
    const threeDaysFromNow = new Date(now);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const threeDaysStart = new Date(threeDaysFromNow);
    threeDaysStart.setHours(0, 0, 0, 0);
    const threeDaysEnd = new Date(threeDaysFromNow);
    threeDaysEnd.setHours(23, 59, 59, 999);

    const { data: expiringSoon3, error: soon3Error } = await supabase
      .from('profiles')
      .select('user_id, full_name, phone, plan, plan_expires_at')
      .in('plan_status', ['active', 'trial'])
      .gte('plan_expires_at', threeDaysStart.toISOString())
      .lte('plan_expires_at', threeDaysEnd.toISOString());

    if (soon3Error) {
      results.errors.push(`Erro ao buscar 3 dias: ${soon3Error.message}`);
    } else if (expiringSoon3?.length > 0) {
      console.log(`📋 ${expiringSoon3.length} planos expirando em 3 dias`);

      for (const user of expiringSoon3) {
        results.reminders3Days++;

        const planName = user.plan === 'pro' ? 'Pro' : user.plan === 'essential' ? 'Start' : 'Trial';

        // Criar notificação
        await supabase.from('notifications').insert({
          user_id: user.user_id,
          type: 'plan_expiring_soon',
          title: 'Plano expira em 3 dias ⏰',
          message: `Seu plano ${planName} expira em 3 dias. Renove para continuar usando!`,
          metadata: { plan: user.plan, days_left: 3 },
          read: false,
        });

        // Enviar WhatsApp
        if (user.phone) {
          const msg = `⏰ *Lembrete: 3 dias restantes*\n\nOlá ${user.full_name?.split(' ')[0] || 'Cliente'}!\n\nSeu plano JARDINEI ${planName} expira em *3 dias*.\n\nRenove agora e não perca acesso!\n\n👉 jardinei.com/upgrade`;
          await sendWhatsAppMessage(user.phone, msg);
        }
      }
    }

    // ============================================
    // 4. LEMBRETE 7 DIAS ANTES (só trials)
    // ============================================
    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const sevenDaysStart = new Date(sevenDaysFromNow);
    sevenDaysStart.setHours(0, 0, 0, 0);
    const sevenDaysEnd = new Date(sevenDaysFromNow);
    sevenDaysEnd.setHours(23, 59, 59, 999);

    // Na verdade trials são 7 dias, então vamos fazer 1 dia antes
    const oneDayFromNow = new Date(now);
    oneDayFromNow.setDate(oneDayFromNow.getDate() + 1);
    const oneDayStart = new Date(oneDayFromNow);
    oneDayStart.setHours(0, 0, 0, 0);
    const oneDayEnd = new Date(oneDayFromNow);
    oneDayEnd.setHours(23, 59, 59, 999);

    const { data: expiringSoon1, error: soon1Error } = await supabase
      .from('profiles')
      .select('user_id, full_name, phone, plan, plan_status')
      .eq('plan_status', 'trial')
      .gte('plan_expires_at', oneDayStart.toISOString())
      .lte('plan_expires_at', oneDayEnd.toISOString());

    if (soon1Error) {
      results.errors.push(`Erro ao buscar 1 dia: ${soon1Error.message}`);
    } else if (expiringSoon1?.length > 0) {
      console.log(`📋 ${expiringSoon1.length} trials expirando amanhã`);

      for (const user of expiringSoon1) {
        results.reminders7Days++; // Usando mesmo contador

        // Criar notificação
        await supabase.from('notifications').insert({
          user_id: user.user_id,
          type: 'trial_expiring_tomorrow',
          title: 'Trial expira amanhã! ⏰',
          message: 'Seu período de teste acaba amanhã. Assine agora para não perder acesso!',
          metadata: { days_left: 1 },
          read: false,
        });

        // Enviar WhatsApp
        if (user.phone) {
          const msg = `🔔 *Último dia de teste!*\n\nOlá ${user.full_name?.split(' ')[0] || 'Cliente'}!\n\nSeu período de teste do JARDINEI acaba *amanhã*!\n\nAssine agora com desconto especial:\n\n🎟️ Use o cupom *BEMVINDO* e ganhe 20% OFF!\n\n👉 jardinei.com/upgrade`;
          await sendWhatsAppMessage(user.phone, msg);
        }
      }
    }

    console.log('✅ Verificação concluída:', results);

    return res.status(200).json({
      success: true,
      timestamp: now.toISOString(),
      results,
    });

  } catch (error) {
    console.error('❌ Erro no cron:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
