/**
 * API para processar propostas recorrentes
 * Chamado pelo cron mensalmente
 *
 * Cria novas propostas baseadas em propostas marcadas como recorrentes
 *
 * Campos necessários na tabela proposals:
 * - is_recurring BOOLEAN DEFAULT false
 * - recurring_frequency TEXT (monthly, quarterly, yearly)
 * - next_recurrence_date DATE
 * - parent_proposal_id UUID (referência à proposta original)
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Gerar short_id único
function generateShortId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  const results = {
    processed: 0,
    created: 0,
    errors: [],
  };

  try {
    console.log('🔄 Processando propostas recorrentes...', today);

    // Buscar propostas recorrentes que precisam gerar nova proposta
    const { data: recurringProposals, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('is_recurring', true)
      .eq('status', 'approved')
      .lte('next_recurrence_date', today);

    if (error) {
      throw error;
    }

    console.log(`📋 ${recurringProposals?.length || 0} propostas recorrentes para processar`);

    for (const proposal of recurringProposals || []) {
      results.processed++;

      try {
        // Calcular próxima data de recorrência
        let nextDate = new Date(proposal.next_recurrence_date);
        switch (proposal.recurring_frequency) {
          case 'monthly':
            nextDate.setMonth(nextDate.getMonth() + 1);
            break;
          case 'quarterly':
            nextDate.setMonth(nextDate.getMonth() + 3);
            break;
          case 'yearly':
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;
          default:
            nextDate.setMonth(nextDate.getMonth() + 1);
        }

        // Calcular validade (7 dias a partir de hoje)
        const validUntil = new Date(now);
        validUntil.setDate(validUntil.getDate() + 7);

        // Gerar novo short_id
        const shortId = generateShortId();

        // Criar nova proposta baseada na recorrente
        const newProposal = {
          user_id: proposal.user_id,
          short_id: shortId,
          client_name: proposal.client_name,
          client_phone: proposal.client_phone,
          client_email: proposal.client_email,
          title: proposal.title,
          service_type: proposal.service_type,
          items: proposal.items,
          total: proposal.total,
          notes: proposal.notes,
          status: 'draft', // Nova proposta começa como rascunho
          valid_until: validUntil.toISOString(),
          is_recurring: false, // A nova proposta NÃO é recorrente
          parent_proposal_id: proposal.id, // Referência à original
          created_at: now.toISOString(),
        };

        const { data: createdProposal, error: createError } = await supabase
          .from('proposals')
          .insert(newProposal)
          .select('id, short_id')
          .single();

        if (createError) {
          results.errors.push(`Erro ao criar proposta: ${createError.message}`);
          continue;
        }

        // Atualizar próxima data de recorrência na proposta original
        await supabase
          .from('proposals')
          .update({ next_recurrence_date: nextDate.toISOString().split('T')[0] })
          .eq('id', proposal.id);

        // Criar notificação para o usuário
        await supabase.from('notifications').insert({
          user_id: proposal.user_id,
          type: 'recurring_proposal',
          title: 'Nova proposta recorrente criada 🔄',
          message: `Proposta para ${proposal.client_name} foi criada automaticamente. Revise e envie!`,
          metadata: {
            proposal_id: createdProposal.id,
            short_id: createdProposal.short_id,
            client_name: proposal.client_name,
          },
          read: false,
        });

        results.created++;
        console.log(`✅ Proposta criada: ${createdProposal.short_id} para ${proposal.client_name}`);

      } catch (err) {
        results.errors.push(`Erro processando ${proposal.id}: ${err.message}`);
      }
    }

    console.log('🔄 Processamento concluído:', results);

    return res.status(200).json({
      success: true,
      timestamp: now.toISOString(),
      results,
    });

  } catch (error) {
    console.error('❌ Erro ao processar propostas recorrentes:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
