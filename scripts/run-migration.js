// Script para executar migrations no Supabase
// Uso: node scripts/run-migration.js

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://nnqctrjvtacswjvdgred.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ucWN0cmp2dGFjc3dqdmRncmVkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODUyMDk3MCwiZXhwIjoyMDg0MDk2OTcwfQ.R7dDcFqYV_r5w-A32S6hu0HogtKnwKBz0pIyk5dkLes';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false }
});

async function runMigration() {
  console.log('🚀 Executando migration...\n');

  // Criar tabela agenda_items
  console.log('📅 Criando tabela agenda_items...');
  const { error: agendaError } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS public.agenda_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
        title TEXT NOT NULL,
        client TEXT,
        client_id UUID,
        date DATE NOT NULL,
        time TIME,
        location TEXT,
        type TEXT DEFAULT 'service',
        notes TEXT,
        completed BOOLEAN DEFAULT false,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });

  if (agendaError) {
    // Tenta via query direta se RPC não existir
    const { data, error } = await supabase.from('agenda_items').select('id').limit(1);
    if (error && error.code === 'PGRST205') {
      console.log('   ⚠️ Tabela não existe, precisa criar manualmente no Supabase Dashboard');
      console.log('   URL: https://supabase.com/dashboard/project/nnqctrjvtacswjvdgred/sql\n');
    } else {
      console.log('   ✅ Tabela já existe!\n');
    }
  } else {
    console.log('   ✅ Tabela criada!\n');
  }

  // Criar tabela contracts
  console.log('📝 Criando tabela contracts...');
  const { data: contractsData, error: contractsError } = await supabase.from('contracts').select('id').limit(1);
  if (contractsError && contractsError.code === 'PGRST205') {
    console.log('   ⚠️ Tabela não existe, precisa criar manualmente no Supabase Dashboard');
    console.log('   URL: https://supabase.com/dashboard/project/nnqctrjvtacswjvdgred/sql\n');
  } else {
    console.log('   ✅ Tabela já existe!\n');
  }

  // Verificar todas as tabelas
  console.log('📊 Verificando tabelas existentes...\n');

  const tables = [
    'profiles', 'proposals', 'proposal_items', 'notifications',
    'catalog_items', 'coupons', 'proposal_settings', 'proposal_templates',
    'payments', 'payment_history', 'webhook_logs', 'clients',
    'agenda_items', 'contracts'
  ];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('id').limit(1);
    if (error && error.code === 'PGRST205') {
      console.log(`   ❌ ${table} - NÃO EXISTE`);
    } else {
      console.log(`   ✅ ${table} - OK`);
    }
  }

  console.log('\n✨ Verificação completa!\n');
}

runMigration().catch(console.error);
