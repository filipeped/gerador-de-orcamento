/**
 * API para validar cupons de desconto
 * URL: https://www.jardinei.com/api/validate-coupon
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// CORS headers
const allowedOrigins = [
  'https://www.jardinei.com',
  'https://jardinei.com',
  'http://localhost:8080',
  'http://localhost:3000',
];

function getCorsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const corsHeaders = getCorsHeaders(origin);
  Object.entries(corsHeaders).forEach(([key, value]) => res.setHeader(key, value));

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, plan } = req.body;

    if (!code) {
      return res.status(400).json({ valid: false, error: 'Código do cupom é obrigatório' });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Buscar cupom
    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase().trim())
      .eq('active', true)
      .single();

    if (error || !coupon) {
      return res.status(200).json({ valid: false, error: 'Cupom inválido ou expirado' });
    }

    // Verificar validade
    if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) {
      return res.status(200).json({ valid: false, error: 'Cupom expirado' });
    }

    // Verificar limite de usos
    if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
      return res.status(200).json({ valid: false, error: 'Cupom esgotado' });
    }

    // Verificar se aplica ao plano (coluna "plans" é um array)
    if (plan && coupon.plans && coupon.plans.length > 0 && !coupon.plans.includes(plan)) {
      return res.status(200).json({ valid: false, error: 'Cupom não válido para este plano' });
    }

    return res.status(200).json({
      valid: true,
      discount_percent: coupon.discount_percent,
      code: coupon.code,
    });

  } catch (error) {
    console.error('Erro ao validar cupom:', error);
    return res.status(500).json({ valid: false, error: 'Erro interno' });
  }
}
