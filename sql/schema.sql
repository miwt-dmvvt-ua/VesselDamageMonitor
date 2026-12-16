create table if not exists public.vessel_incidents (
  id text primary key, seq integer not null, year integer not null, month_label text default '',
  vessel_raw text not null, cargo_raw text default '', location_raw text default '',
  damage_raw text default '', casualties_raw text default '', measures_raw text default '',
  status_raw text default '', category_from_color text default '', is_kakhovka boolean default false,
  updated_at timestamptz default now()
);
alter table public.vessel_incidents enable row level security;
