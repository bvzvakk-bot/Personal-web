create table if not exists public.studio_leads (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 business_name text not null, contact_name text, email text, phone text, city text, country text not null default 'Pakistan',
 service_interest text, notes text, status text not null default 'new' check(status in ('new','contacted','interested','proposal_sent','won','lost','do_not_contact')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id)
);
create table if not exists public.studio_projects (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 lead_id uuid, service_key text not null default 'social-content', title text not null, scope text,
 amount numeric(12,2) not null default 0 check(amount>=0), currency_code text not null default 'PKR',
 status text not null default 'proposed' check(status in ('proposed','approved','in_progress','review','delivered','cancelled')),
 due_date date, revision_limit integer not null default 2 check(revision_limit between 0 and 20),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id),
 foreign key(lead_id,user_id) references public.studio_leads(id,user_id) on delete set null
);
create table if not exists public.studio_payments (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid not null, amount numeric(12,2) not null check(amount>0), currency_code text not null default 'PKR',
 status text not null default 'received' check(status in ('received','refunded')), reference text,
 received_at timestamptz not null default now(), created_at timestamptz not null default now(),
 foreign key(project_id,user_id) references public.studio_projects(id,user_id) on delete cascade
);
create table if not exists public.studio_content_jobs (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid, channel text not null default 'instagram', format text not null default 'post',
 brief text not null, generated_copy text, status text not null default 'draft' check(status in ('draft','needs_review','approved','delivered')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(project_id,user_id) references public.studio_projects(id,user_id) on delete set null
);
alter table public.studio_leads enable row level security;
alter table public.studio_projects enable row level security;
alter table public.studio_payments enable row level security;
alter table public.studio_content_jobs enable row level security;
drop policy if exists studio_leads_owner_all on public.studio_leads;
create policy studio_leads_owner_all on public.studio_leads for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists studio_projects_owner_all on public.studio_projects;
create policy studio_projects_owner_all on public.studio_projects for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists studio_payments_owner_all on public.studio_payments;
create policy studio_payments_owner_all on public.studio_payments for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists studio_content_owner_all on public.studio_content_jobs;
create policy studio_content_owner_all on public.studio_content_jobs for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create index if not exists studio_leads_user_created_idx on public.studio_leads(user_id,created_at desc);
create index if not exists studio_projects_user_created_idx on public.studio_projects(user_id,created_at desc);
create index if not exists studio_payments_user_received_idx on public.studio_payments(user_id,received_at desc);
create index if not exists studio_content_user_created_idx on public.studio_content_jobs(user_id,created_at desc);
drop trigger if exists studio_leads_updated_at on public.studio_leads;
create trigger studio_leads_updated_at before update on public.studio_leads for each row execute procedure public.set_updated_at();
drop trigger if exists studio_projects_updated_at on public.studio_projects;
create trigger studio_projects_updated_at before update on public.studio_projects for each row execute procedure public.set_updated_at();
drop trigger if exists studio_content_updated_at on public.studio_content_jobs;
create trigger studio_content_updated_at before update on public.studio_content_jobs for each row execute procedure public.set_updated_at();
