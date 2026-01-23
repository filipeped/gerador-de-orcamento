import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Debug: verificar se as variáveis estão definidas
if (!supabaseUrl || !supabaseKey) {
  console.error('Missing env vars:', {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseKey
  });
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).send('ID da proposta não informado');
  }

  try {
    // Buscar proposta pelo shortId ou id
    let proposal;

    // Primeiro tenta buscar por shortId
    const { data: proposalByShortId, error: error1 } = await supabase
      .from('proposals')
      .select('*')
      .eq('short_id', id)
      .single();

    if (proposalByShortId) {
      proposal = proposalByShortId;
    } else {
      // Se não encontrar, tenta por id (UUID)
      const { data: proposalById, error: error2 } = await supabase
        .from('proposals')
        .select('*')
        .eq('id', id)
        .single();

      proposal = proposalById;
    }

    if (!proposal) {
      console.error('Proposta não encontrada:', { id, error: error1 });
      return res.status(404).send('Proposta não encontrada');
    }

    // Buscar perfil separadamente
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_name, logo_url')
      .eq('user_id', proposal.user_id)
      .single();

    const companyName = proposal.company_name || profile?.company_name || 'Orçamento';
    const clientName = proposal.client_name || 'Cliente';
    const total = proposal.total || 0;
    const logoUrl = proposal.company_logo || profile?.logo_url || 'https://verproposta.online/icons/icon-512x512.png';

    const formattedTotal = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(total);

    const title = `${companyName} - Orçamento para ${clientName}`;
    const description = `Orçamento no valor de ${formattedTotal}. Clique para visualizar os detalhes.`;
    const url = `https://verproposta.online/p/${id}`;

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${logoUrl}">

  <!-- Twitter -->
  <meta name="twitter:card" content="summary">
  <meta name="twitter:url" content="${url}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${logoUrl}">

  <!-- Redirect para a página real -->
  <meta http-equiv="refresh" content="0;url=${url}">
  <script>window.location.href = "${url}";</script>
</head>
<body>
  <p>Redirecionando para <a href="${url}">${title}</a>...</p>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    return res.status(200).send(html);

  } catch (error) {
    console.error('Erro ao buscar proposta:', error);
    return res.status(500).send('Erro interno');
  }
}
