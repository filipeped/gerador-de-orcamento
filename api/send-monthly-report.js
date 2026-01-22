/**
 * API para enviar relatório mensal por email
 * Chamado no primeiro dia de cada mês
 *
 * Envia um resumo do mês anterior para cada usuário ativo
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'JARDINEI <noreply@jardinei.com>';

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

// Formatar moeda
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Gerar HTML do relatório
function generateReportHtml(data) {
  const {
    name,
    monthName,
    year,
    totalProposals,
    approvedProposals,
    totalRevenue,
    pendingRevenue,
    conversionRate,
    topClients,
    comparison,
  } = data;

  const growthColor = comparison.growth >= 0 ? '#16a34a' : '#dc2626';
  const growthIcon = comparison.growth >= 0 ? '📈' : '📉';
  const growthText = comparison.growth >= 0 ? `+${comparison.growth}%` : `${comparison.growth}%`;

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #16a34a; margin: 0;">JARDINEI</h1>
        <p style="color: #666; margin-top: 5px;">Seu relatório de ${monthName}</p>
      </div>

      <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #16a34a, #15803d); padding: 24px; color: white;">
          <p style="margin: 0; opacity: 0.9;">Olá ${name}! 👋</p>
          <h2 style="margin: 8px 0 0;">Seu resumo de ${monthName} ${year}</h2>
        </div>

        <!-- Main Stats -->
        <div style="padding: 24px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
            <div style="text-align: center; flex: 1;">
              <p style="color: #666; font-size: 12px; margin: 0;">FATURAMENTO</p>
              <p style="color: #16a34a; font-size: 28px; font-weight: bold; margin: 8px 0 0;">${formatCurrency(totalRevenue)}</p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px;">
            <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; text-align: center;">
              <p style="color: #666; font-size: 11px; margin: 0;">PROPOSTAS</p>
              <p style="color: #166534; font-size: 24px; font-weight: bold; margin: 4px 0;">${totalProposals}</p>
            </div>
            <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; text-align: center;">
              <p style="color: #666; font-size: 11px; margin: 0;">APROVADAS</p>
              <p style="color: #166534; font-size: 24px; font-weight: bold; margin: 4px 0;">${approvedProposals}</p>
            </div>
            <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; text-align: center;">
              <p style="color: #666; font-size: 11px; margin: 0;">CONVERSÃO</p>
              <p style="color: #166534; font-size: 24px; font-weight: bold; margin: 4px 0;">${conversionRate}%</p>
            </div>
          </div>

          <!-- Comparison -->
          ${comparison.hasPrevious ? `
          <div style="background: #f8fafc; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
            <p style="margin: 0; color: #666; font-size: 13px;">
              ${growthIcon} Comparado com ${comparison.previousMonth}:
              <strong style="color: ${growthColor};">${growthText}</strong>
              ${comparison.growth >= 0 ? 'de crescimento!' : ''}
            </p>
          </div>
          ` : ''}

          <!-- Pending -->
          ${pendingRevenue > 0 ? `
          <div style="background: #fffbeb; border-radius: 8px; padding: 16px; margin-bottom: 20px; border: 1px solid #fcd34d;">
            <p style="margin: 0; color: #92400e;">
              💰 Você tem <strong>${formatCurrency(pendingRevenue)}</strong> em propostas pendentes de aprovação
            </p>
          </div>
          ` : ''}

          <!-- Top Clients -->
          ${topClients.length > 0 ? `
          <div style="margin-bottom: 20px;">
            <p style="color: #666; font-size: 12px; margin: 0 0 12px;">SEUS MELHORES CLIENTES</p>
            ${topClients.map((client, i) => `
              <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                <span style="color: #374151;">${i + 1}. ${client.name}</span>
                <span style="color: #16a34a; font-weight: 500;">${formatCurrency(client.total)}</span>
              </div>
            `).join('')}
          </div>
          ` : ''}

          <!-- CTA -->
          <div style="text-align: center; padding-top: 20px;">
            <a href="https://www.jardinei.com/propostas" style="background: #16a34a; color: white; padding: 14px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; display: inline-block;">
              Ver Minhas Propostas
            </a>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
        <p>© ${year} JARDINEI - Todos os direitos reservados</p>
        <p>Você recebe este email porque é usuário do JARDINEI</p>
      </div>
    </div>
  `;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();

  // Calcular mês anterior
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const twoMonthsAgoEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0, 23, 59, 59);

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const results = {
    sent: 0,
    skipped: 0,
    errors: [],
  };

  try {
    console.log('📊 Gerando relatórios mensais...', lastMonth.toISOString());

    // Buscar usuários ativos (com propostas ou plano pago)
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('user_id, full_name, plan')
      .or('plan.neq.free,plan.is.null');

    if (usersError) {
      throw usersError;
    }

    console.log(`📋 ${users?.length || 0} usuários para processar`);

    for (const user of users || []) {
      try {
        // Buscar email do usuário
        const { data: authUser } = await supabase.auth.admin.getUserById(user.user_id);
        const email = authUser?.user?.email;

        if (!email) {
          results.skipped++;
          continue;
        }

        // Buscar propostas do mês anterior
        const { data: proposals } = await supabase
          .from('proposals')
          .select('id, client_name, total, status, created_at')
          .eq('user_id', user.user_id)
          .gte('created_at', lastMonth.toISOString())
          .lte('created_at', lastMonthEnd.toISOString());

        // Se não teve atividade, pular
        if (!proposals || proposals.length === 0) {
          results.skipped++;
          continue;
        }

        // Calcular estatísticas
        const approvedProposals = proposals.filter(p => p.status === 'approved');
        const pendingProposals = proposals.filter(p => ['sent', 'viewed'].includes(p.status));
        const totalRevenue = approvedProposals.reduce((sum, p) => sum + (p.total || 0), 0);
        const pendingRevenue = pendingProposals.reduce((sum, p) => sum + (p.total || 0), 0);
        const conversionRate = proposals.length > 0
          ? Math.round((approvedProposals.length / proposals.length) * 100)
          : 0;

        // Buscar propostas do mês anterior para comparação
        const { data: previousProposals } = await supabase
          .from('proposals')
          .select('id, total, status')
          .eq('user_id', user.user_id)
          .eq('status', 'approved')
          .gte('created_at', twoMonthsAgo.toISOString())
          .lte('created_at', twoMonthsAgoEnd.toISOString());

        const previousRevenue = previousProposals?.reduce((sum, p) => sum + (p.total || 0), 0) || 0;
        const growth = previousRevenue > 0
          ? Math.round(((totalRevenue - previousRevenue) / previousRevenue) * 100)
          : (totalRevenue > 0 ? 100 : 0);

        // Top clientes
        const clientTotals: Record<string, number> = {};
        for (const p of approvedProposals) {
          clientTotals[p.client_name] = (clientTotals[p.client_name] || 0) + (p.total || 0);
        }
        const topClients = Object.entries(clientTotals)
          .map(([name, total]) => ({ name, total }))
          .sort((a, b) => b.total - a.total)
          .slice(0, 3);

        // Gerar email
        const reportData = {
          name: user.full_name?.split(' ')[0] || 'Cliente',
          monthName: monthNames[lastMonth.getMonth()],
          year: lastMonth.getFullYear(),
          totalProposals: proposals.length,
          approvedProposals: approvedProposals.length,
          totalRevenue,
          pendingRevenue,
          conversionRate,
          topClients,
          comparison: {
            hasPrevious: previousRevenue > 0,
            previousMonth: monthNames[twoMonthsAgo.getMonth()],
            growth,
          },
        };

        const subject = `📊 Seu relatório de ${reportData.monthName} - ${formatCurrency(totalRevenue)} faturados`;
        const html = generateReportHtml(reportData);

        const sent = await sendEmail(email, subject, html);
        if (sent) {
          results.sent++;
        } else {
          results.errors.push(`Falha ao enviar para ${email}`);
        }

      } catch (err) {
        results.errors.push(`Erro processando ${user.user_id}: ${err.message}`);
      }
    }

    console.log('📊 Relatórios enviados:', results);

    return res.status(200).json({
      success: true,
      timestamp: now.toISOString(),
      month: monthNames[lastMonth.getMonth()],
      results,
    });

  } catch (error) {
    console.error('❌ Erro ao enviar relatórios:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
