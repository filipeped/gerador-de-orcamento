-- JARDINEI Database Schema
-- Execute este SQL no Supabase SQL Editor (supabase.com/dashboard/project/[seu-projeto]/sql)

-- Habilitar UUID
create extension if not exists "uuid-ossp";

-- Tabela de perfis (extensão do auth.users)
create table if not exists profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade unique not null,
  name text not null default '',
  email text not null default '',
  phone text default '',
  company_name text default '',
  company_cnpj text default '',
  company_address text default '',
  notifications_email boolean default true,
  notifications_whatsapp boolean default true,
  notifications_proposal_viewed boolean default true,
  notifications_proposal_approved boolean default true,
  notifications_service_reminder boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de clientes
create table if not exists clients (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  email text default '',
  phone text default '',
  address text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de itens do catálogo
create table if not exists catalog_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  category text not null default 'Plantas',
  image text default '',
  image_url text,
  prices jsonb default '{"default": 0}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de propostas/orçamentos
create table if not exists proposals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  client_id uuid references clients(id) on delete set null,
  client_name text not null,
  client_email text default '',
  client_phone text default '',
  service_type text not null default 'outro',
  title text not null,
  description text default '',
  notes text default '',
  valid_until date not null,
  status text not null default 'draft' check (status in ('draft', 'sent', 'viewed', 'approved', 'expired')),
  total numeric(10, 2) default 0,
  sent_at timestamp with time zone,
  viewed_at timestamp with time zone,
  approved_at timestamp with time zone,
  signature text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de itens das propostas
create table if not exists proposal_items (
  id uuid primary key default uuid_generate_v4(),
  proposal_id uuid references proposals(id) on delete cascade not null,
  name text not null,
  description text default '',
  quantity integer not null default 1,
  unit_price numeric(10, 2) not null default 0,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de eventos da agenda
create table if not exists events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  client text default '',
  date date not null,
  time time not null,
  location text default '',
  type text not null default 'service' check (type in ('service', 'visit', 'meeting')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Índices para performance
create index if not exists idx_profiles_user_id on profiles(user_id);
create index if not exists idx_clients_user_id on clients(user_id);
create index if not exists idx_catalog_items_user_id on catalog_items(user_id);
create index if not exists idx_proposals_user_id on proposals(user_id);
create index if not exists idx_proposals_status on proposals(status);
create index if not exists idx_proposal_items_proposal_id on proposal_items(proposal_id);
create index if not exists idx_events_user_id on events(user_id);
create index if not exists idx_events_date on events(date);

-- RLS (Row Level Security) - Segurança por usuário
alter table profiles enable row level security;
alter table clients enable row level security;
alter table catalog_items enable row level security;
alter table proposals enable row level security;
alter table proposal_items enable row level security;
alter table events enable row level security;

-- Políticas de segurança para profiles
create policy "Users can view own profile" on profiles for select using (auth.uid() = user_id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = user_id);

-- Políticas de segurança para clients
create policy "Users can view own clients" on clients for select using (auth.uid() = user_id);
create policy "Users can insert own clients" on clients for insert with check (auth.uid() = user_id);
create policy "Users can update own clients" on clients for update using (auth.uid() = user_id);
create policy "Users can delete own clients" on clients for delete using (auth.uid() = user_id);

-- Políticas de segurança para catalog_items
create policy "Users can view own catalog" on catalog_items for select using (auth.uid() = user_id);
create policy "Users can insert own catalog" on catalog_items for insert with check (auth.uid() = user_id);
create policy "Users can update own catalog" on catalog_items for update using (auth.uid() = user_id);
create policy "Users can delete own catalog" on catalog_items for delete using (auth.uid() = user_id);

-- Políticas de segurança para proposals
create policy "Users can view own proposals" on proposals for select using (auth.uid() = user_id);
create policy "Users can insert own proposals" on proposals for insert with check (auth.uid() = user_id);
create policy "Users can update own proposals" on proposals for update using (auth.uid() = user_id);
create policy "Users can delete own proposals" on proposals for delete using (auth.uid() = user_id);
-- Permitir que qualquer pessoa veja propostas pelo link público (para cliente visualizar)
create policy "Anyone can view proposals by id" on proposals for select using (true);

-- Políticas de segurança para proposal_items
create policy "Users can view own proposal items" on proposal_items for select using (
  exists (select 1 from proposals where proposals.id = proposal_items.proposal_id and proposals.user_id = auth.uid())
);
create policy "Users can insert own proposal items" on proposal_items for insert with check (
  exists (select 1 from proposals where proposals.id = proposal_items.proposal_id and proposals.user_id = auth.uid())
);
create policy "Users can update own proposal items" on proposal_items for update using (
  exists (select 1 from proposals where proposals.id = proposal_items.proposal_id and proposals.user_id = auth.uid())
);
create policy "Users can delete own proposal items" on proposal_items for delete using (
  exists (select 1 from proposals where proposals.id = proposal_items.proposal_id and proposals.user_id = auth.uid())
);
-- Permitir que qualquer pessoa veja itens de proposta (para página pública)
create policy "Anyone can view proposal items" on proposal_items for select using (true);

-- Políticas de segurança para events
create policy "Users can view own events" on events for select using (auth.uid() = user_id);
create policy "Users can insert own events" on events for insert with check (auth.uid() = user_id);
create policy "Users can update own events" on events for update using (auth.uid() = user_id);
create policy "Users can delete own events" on events for delete using (auth.uid() = user_id);

-- Função para criar perfil automaticamente quando usuário se registra
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger para criar perfil automaticamente
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Função para atualizar updated_at automaticamente
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Triggers para atualizar updated_at
create trigger update_profiles_updated_at before update on profiles for each row execute procedure update_updated_at_column();
create trigger update_clients_updated_at before update on clients for each row execute procedure update_updated_at_column();
create trigger update_catalog_items_updated_at before update on catalog_items for each row execute procedure update_updated_at_column();
create trigger update_proposals_updated_at before update on proposals for each row execute procedure update_updated_at_column();
create trigger update_events_updated_at before update on events for each row execute procedure update_updated_at_column();
