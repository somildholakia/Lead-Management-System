create table public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  full_name varchar(120) not null check (trim(full_name) <> ''),
  email varchar(254) not null check (email like '%_@_%._%'),
  phone varchar(16) not null check (phone ~ '^[+]?[0-9]{7,15}$'),
  company varchar(120) not null check (trim(company) <> ''),
  source varchar(80) not null check (trim(source) <> ''),
  status text not null default 'New' check (status in ('New','Contacted','Follow-up','Converted','Lost')),
  follow_up date,
  remarks varchar(2000) not null default '',
  created_at timestamptz not null default now(),
  check (status <> 'Follow-up' or follow_up is not null)
);
create index leads_recent on public.leads(owner_id, created_at desc, id desc);
create index leads_status on public.leads(owner_id, status);
alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
grant select, delete on public.leads to authenticated;
grant insert(full_name,email,phone,company,source,status,follow_up,remarks),
      update(full_name,email,phone,company,source,status,follow_up,remarks)
      on public.leads to authenticated;
create policy own_leads on public.leads for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
