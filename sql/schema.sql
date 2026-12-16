create table if not exists public.vessel_incidents (
  id text primary key,
  sheet text default 'Загальна',
  seq integer not null,
  year integer not null,
  month_label text default '',
  vessel_raw text not null,
  cargo_raw text default '',
  location_raw text default '',
  damage_raw text default '',
  casualties_raw text default '',
  measures_raw text default '',
  status_raw text default '',
  category_from_color text default '',
  is_kakhovka boolean default false,
  status_fill text default '',
  updated_at timestamptz default now()
);

create table if not exists public.audit_log (
  id bigserial primary key,
  created_at timestamptz default now(),
  operator_name text default '',
  action text not null,
  record_id text default '',
  summary text default ''
);

alter table public.vessel_incidents enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "Allow read/write vessel_incidents" on public.vessel_incidents;
create policy "Allow read/write vessel_incidents"
  on public.vessel_incidents for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "Allow read/write audit_log" on public.audit_log;
create policy "Allow read/write audit_log"
  on public.audit_log for all to anon, authenticated
  using (true) with check (true);

alter table public.vessel_incidents
  add column if not exists sheet text default 'Загальна',
  add column if not exists status_fill text default '';

create table if not exists public.audit_log (
  id bigserial primary key,
  created_at timestamptz default now(),
  operator_name text default '',
  action text not null,
  record_id text default '',
  summary text default ''
);

alter table public.vessel_incidents enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "Allow read/write vessel_incidents" on public.vessel_incidents;
create policy "Allow read/write vessel_incidents"
  on public.vessel_incidents for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "Allow read/write audit_log" on public.audit_log;
create policy "Allow read/write audit_log"
  on public.audit_log for all to anon, authenticated
  using (true) with check (true);

notify pgrst, 'reload schema';

create table if not exists public.app_meta (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

alter table public.app_meta enable row level security;

drop policy if exists "Allow read/write app_meta" on public.app_meta;
create policy "Allow read/write app_meta"
  on public.app_meta for all to anon, authenticated
  using (true) with check (true);

notify pgrst, 'reload schema';

create table if not exists public.app_meta (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
alter table public.app_meta enable row level security;
drop policy if exists "Allow read/write app_meta" on public.app_meta;
create policy "Allow read/write app_meta"
  on public.app_meta for all to anon, authenticated
  using (true) with check (true);
notify pgrst, 'reload schema';
