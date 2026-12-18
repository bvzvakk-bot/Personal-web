-- Markaz Automation initial schema. Apply with Supabase CLI after creating a project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  store_name text not null default 'My Store',
  country_code text not null default 'PK',
  currency_code text not null default 'PKR',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'manual',
  provider_product_id text,
  name text not null,
  category text,
  description text,
  image_url text,
  cost_price numeric(12,2),
  selling_price numeric(12,2),
  commission numeric(12,2),
  currency_code text not null default 'PKR',
  status text not null default 'draft' check (status in ('draft','ready','archived','needs_review')),
  source_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  provider text not null default 'manual',
  provider_order_id text,
  customer_name text,
  customer_phone text,
  delivery_address text,
  quantity integer not null default 1 check (quantity > 0),
  total_amount numeric(12,2),
  commission_amount numeric(12,2),
  currency_code text not null default 'PKR',
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled','returned')),
  source_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('whatsapp','messenger','instagram','manual')),
  provider_conversation_id text,
  customer_name text,
  customer_handle text,
  last_message_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound','outbound')),
  body text not null,
  provider_message_id text,
  ai_generated boolean not null default false,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.automation_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  workflow_key text not null,
  enabled boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, workflow_key)
);

create table if not exists public.provider_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  external_account_id text,
  status text not null default 'pending' check (status in ('pending','connected','expired','revoked','error')),
  token_reference text, -- reference to server-side encrypted secret storage; never store plaintext tokens here
  scopes text[] not null default '{}',
  expires_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, provider, external_account_id)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.automation_rules enable row level security;
alter table public.provider_connections enable row level security;

create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own products" on public.products for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own orders" on public.orders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own conversations" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage messages in own conversations" on public.messages for all using (
  exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())
) with check (
  exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())
);
create policy "Users manage own automation rules" on public.automation_rules for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view own provider connections" on public.provider_connections for select using (auth.uid() = user_id);


-- Profile bootstrap for newly registered users.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, store_name, country_code, currency_code)
  values (new.id, coalesce(new.raw_user_meta_data->>'store_name', 'My Store'), 'PK', 'PKR')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workflow_key text not null,
  status text not null default 'queued' check (status in ('queued','running','succeeded','failed','cancelled')),
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.automation_runs enable row level security;
create policy "Users view own automation runs" on public.automation_runs for select using (auth.uid() = user_id);
create policy "Users create own automation runs" on public.automation_runs for insert with check (auth.uid() = user_id);

create index if not exists products_user_created_idx on public.products(user_id, created_at desc);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);
create index if not exists conversations_user_last_message_idx on public.conversations(user_id, last_message_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at desc);
create index if not exists automation_runs_user_created_idx on public.automation_runs(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array['products','orders','automation_rules','provider_connections'] loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', t, t);
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute procedure public.set_updated_at()', t, t);
  end loop;
end $$;
