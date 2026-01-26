/**
 * API para admin deletar usuário completamente
 * Deleta do auth.users e todas as tabelas relacionadas
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  // Apenas POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId, adminId } = req.body;

  if (!userId || !adminId) {
    return res.status(400).json({ error: 'userId e adminId são obrigatórios' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verificar se quem está chamando é admin
    const { data: adminData, error: adminError } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('user_id', adminId)
      .single();

    if (adminError) {
      console.error('Erro ao verificar admin:', adminError);
      return res.status(403).json({ error: 'Erro ao verificar permissões' });
    }

    if (!adminData?.is_admin) {
      return res.status(403).json({
        error: 'Acesso não autorizado. Configure is_admin = true no seu perfil.'
      });
    }

    // 1. Deletar propostas
    await supabase.from('proposals').delete().eq('user_id', userId);

    // 2. Deletar itens do catálogo
    await supabase.from('catalog_items').delete().eq('user_id', userId);

    // 3. Deletar notificações
    await supabase.from('notifications').delete().eq('user_id', userId);

    // 4. Deletar histórico de pagamentos
    await supabase.from('payment_history').delete().eq('user_id', userId);

    // 5. Deletar profile
    await supabase.from('profiles').delete().eq('user_id', userId);

    // 6. Deletar do auth.users (precisa de service_role)
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);

    if (authError) {
      console.error('Erro ao deletar do auth:', authError);
      return res.status(500).json({ error: 'Erro ao deletar usuário da autenticação' });
    }

    console.log('Usuário deletado completamente:', userId);

    return res.status(200).json({ success: true, message: 'Usuário deletado completamente' });

  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    return res.status(500).json({ error: 'Erro interno ao deletar usuário' });
  }
}
