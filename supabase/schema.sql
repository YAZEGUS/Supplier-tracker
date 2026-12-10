-- Выполнить целиком в Supabase → SQL Editor.
-- ВАЖНО: замените you@example.com на свой email (в функции is_owner ниже).

create extension if not exists pgcrypto;

create table if not exists public.suppliers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(trim(name)) > 0),
  expected_days smallint[] not null default '{}'
                check (expected_days <@ array[0,1,2,3,4,5,6]::smallint[]),  -- 0 = Пн ... 6 = Вс
  notes         text,
  created_at    timestamptz not null default now()
);

create table if not exists public.arrival_logs (
  id          uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  arrived_at  timestamptz not null default now(),
  comment     text,
  created_at  timestamptz not null default now()
);
create index if not exists arrival_logs_supplier_idx on public.arrival_logs (supplier_id, arrived_at desc);
create index if not exists arrival_logs_arrived_idx  on public.arrival_logs (arrived_at desc);

-- Проверка владельца по email из JWT
create or replace function public.is_owner() returns boolean
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('you@example.com')
$$;

alter table public.suppliers    enable row level security;
alter table public.arrival_logs enable row level security;
alter table public.suppliers    force row level security;
alter table public.arrival_logs force row level security;

drop policy if exists owner_all on public.suppliers;
drop policy if exists owner_all on public.arrival_logs;
create policy owner_all on public.suppliers    for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy owner_all on public.arrival_logs for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Анонимным пользователям доступа нет вообще
revoke all on public.suppliers, public.arrival_logs from anon;
