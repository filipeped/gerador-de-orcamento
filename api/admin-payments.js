/**
 * API endpoint para admin acessar todos os pagamentos
 * Usa service role key para bypass RLS
 * GET /api/admin-payments?days=30
 */

import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Verificar se o usuário é admin via token JWT
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.replace('Bearer ', '');
    const anonClient = createClient(supabaseUrl, process.env.VITE_SUPABASE_ANON_KEY);
    const { data: { user }, error: authError } = await anonClient.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Verificar se é admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('user_id', user.id)
      .single();

    if (!profile?.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Buscar pagamentos
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: payments, error } = await supabase
      .from('payment_history')
      .select('id, user_id, amount, status, paid_at, created_at, asaas_payment_id, invoice_url')
      .gte('paid_at', startDate.toISOString())
      .order('paid_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar pagamentos:', error);
      return res.status(500).json({ error: 'Database error' });
    }

    return res.status(200).json({ payments: payments || [] });
  } catch (error) {
    console.error('Erro no admin-payments:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
