/**
 * API para criar templates de proposta padrão
 * POST /api/seed-templates
 *
 * Tabela SQL necessária:
 * CREATE TABLE proposal_templates (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   user_id UUID REFERENCES auth.users(id),
 *   name TEXT NOT NULL,
 *   description TEXT,
 *   service_type TEXT NOT NULL,
 *   items JSONB NOT NULL DEFAULT '[]',
 *   notes TEXT,
 *   is_default BOOLEAN DEFAULT false,
 *   created_at TIMESTAMPTZ DEFAULT now()
 * );
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Templates padrão do sistema
const DEFAULT_TEMPLATES = [
  {
    name: 'Manutenção Mensal de Jardim',
    description: 'Pacote completo de manutenção mensal para jardins residenciais',
    service_type: 'manutencao',
    items: [
      { name: 'Corte de grama', description: 'Corte com aparador e recolhimento', quantity: 1, unit_price: 150 },
      { name: 'Poda de arbustos', description: 'Poda de formação e limpeza', quantity: 1, unit_price: 80 },
      { name: 'Adubação', description: 'Adubo orgânico NPK', quantity: 1, unit_price: 60 },
      { name: 'Capina e limpeza', description: 'Remoção de ervas daninhas', quantity: 1, unit_price: 70 },
    ],
    notes: 'Visita mensal inclusa. Materiais inclusos no valor.',
    is_default: true,
  },
  {
    name: 'Poda de Árvores',
    description: 'Serviço de poda profissional para árvores de médio porte',
    service_type: 'poda',
    items: [
      { name: 'Poda de árvore', description: 'Poda de limpeza e formação', quantity: 1, unit_price: 250 },
      { name: 'Recolhimento de galhos', description: 'Corte e descarte de galhos', quantity: 1, unit_price: 80 },
      { name: 'Aplicação de cicatrizante', description: 'Proteção dos cortes', quantity: 1, unit_price: 30 },
    ],
    notes: 'Inclui equipamentos de segurança. Descarte de galhos incluso.',
    is_default: true,
  },
  {
    name: 'Projeto de Paisagismo',
    description: 'Projeto completo de paisagismo para área de até 100m²',
    service_type: 'paisagismo',
    items: [
      { name: 'Projeto paisagístico', description: 'Desenho técnico e planta baixa', quantity: 1, unit_price: 800 },
      { name: 'Preparo do terreno', description: 'Limpeza e nivelamento', quantity: 1, unit_price: 400 },
      { name: 'Plantio de mudas', description: 'Plantio com adubo inicial', quantity: 20, unit_price: 35 },
      { name: 'Sistema de irrigação', description: 'Instalação de irrigação automática', quantity: 1, unit_price: 600 },
      { name: 'Pedras decorativas', description: 'Seixos brancos (saco 20kg)', quantity: 5, unit_price: 45 },
    ],
    notes: 'Projeto inclui 2 revisões. Garantia de 30 dias nas mudas.',
    is_default: true,
  },
  {
    name: 'Limpeza de Terreno',
    description: 'Limpeza completa de terreno com vegetação',
    service_type: 'limpeza',
    items: [
      { name: 'Roçada de terreno', description: 'Roçada com roçadeira costal', quantity: 1, unit_price: 300 },
      { name: 'Remoção de entulho', description: 'Coleta e descarte', quantity: 1, unit_price: 200 },
      { name: 'Aplicação de herbicida', description: 'Controle de ervas daninhas', quantity: 1, unit_price: 100 },
    ],
    notes: 'Valor para terrenos de até 500m². Consulte para áreas maiores.',
    is_default: true,
  },
  {
    name: 'Instalação de Gramado',
    description: 'Plantio de grama em placas ou sementes',
    service_type: 'plantio',
    items: [
      { name: 'Preparo do solo', description: 'Revolvimento e adubação', quantity: 1, unit_price: 200 },
      { name: 'Grama esmeralda (m²)', description: 'Grama em placas', quantity: 50, unit_price: 12 },
      { name: 'Plantio e compactação', description: 'Mão de obra de instalação', quantity: 1, unit_price: 300 },
      { name: 'Terra vegetal (m³)', description: 'Cobertura final', quantity: 2, unit_price: 80 },
    ],
    notes: 'Irrigação diária necessária por 15 dias. Garantia de pegamento.',
    is_default: true,
  },
  {
    name: 'Jardim Vertical',
    description: 'Instalação de jardim vertical em parede',
    service_type: 'paisagismo',
    items: [
      { name: 'Estrutura metálica', description: 'Suporte para vasos', quantity: 1, unit_price: 450 },
      { name: 'Vasos de parede', description: 'Vasos autoirrigáveis', quantity: 12, unit_price: 35 },
      { name: 'Mudas de plantas', description: 'Seleção de plantas para sombra', quantity: 12, unit_price: 25 },
      { name: 'Instalação completa', description: 'Montagem e plantio', quantity: 1, unit_price: 350 },
    ],
    notes: 'Plantas selecionadas conforme iluminação do local.',
    is_default: true,
  },
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // Verificar se já existem templates padrão
    const { data: existing } = await supabase
      .from('proposal_templates')
      .select('id')
      .eq('is_default', true)
      .limit(1);

    if (existing && existing.length > 0) {
      return res.status(200).json({
        success: true,
        message: 'Templates padrão já existem',
        count: existing.length,
      });
    }

    // Inserir templates padrão
    const { data, error } = await supabase
      .from('proposal_templates')
      .insert(DEFAULT_TEMPLATES.map(t => ({
        ...t,
        user_id: null, // Templates padrão não têm user_id
      })))
      .select();

    if (error) {
      console.error('Erro ao criar templates:', error);
      return res.status(500).json({ error: 'Erro ao criar templates', details: error });
    }

    console.log('✅ Templates padrão criados:', data?.length);

    return res.status(200).json({
      success: true,
      message: 'Templates padrão criados com sucesso',
      count: data?.length || 0,
      templates: data,
    });

  } catch (error) {
    console.error('Erro ao seed templates:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
