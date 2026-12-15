-- ============================================================
-- PLATAFORMA3 Â· MigraciÃ³n 001 Â· Esquema inicial + RLS
-- Idempotente: se puede ejecutar varias veces sin romper nada.
-- Ejecutar en: Supabase Dashboard > SQL Editor > New query
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 0. Extensiones
-- ------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. Tablas
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  avatar_url text,
  role text check (role in ('admin','editor','usuario')) default 'usuario',
  bio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.areas (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text,
  color_accent text,
  created_at timestamptz default now()
);

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  content text,
  area_id uuid references public.areas(id) on delete set null,
  tags text[],
  media_url text,
  status text check (status in ('draft','published')) default 'draft',
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date timestamptz,
  location text,
  area_id uuid references public.areas(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  status text check (status in ('registered','attended')) default 'registered',
  created_at timestamptz default now(),
  unique (event_id, user_id)
);

create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  amount numeric,
  donation_date timestamptz default now(),
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.impact_metrics (
  id uuid primary key default gen_random_uuid(),
  area_id uuid references public.areas(id) on delete cascade,
  metric_name text not null,
  value numeric,
  unit text,
  updated_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 1.1 ReparaciÃ³n de columnas
-- Si las tablas ya existÃ­an de una versiÃ³n anterior con otro diseÃ±o,
-- esto garantiza que estÃ©n todas las columnas que usa la web.
-- (No borra datos: sÃ³lo aÃ±ade lo que falte.)
-- ------------------------------------------------------------
alter table public.profiles       add column if not exists full_name   text;
alter table public.profiles       add column if not exists avatar_url  text;
alter table public.profiles       add column if not exists role        text default 'usuario';
alter table public.profiles       add column if not exists bio         text;
alter table public.profiles       add column if not exists created_at  timestamptz default now();
alter table public.profiles       add column if not exists updated_at  timestamptz default now();

alter table public.areas          add column if not exists description  text;
alter table public.areas          add column if not exists color_accent text;
alter table public.areas          add column if not exists created_at   timestamptz default now();

alter table public.content_items  add column if not exists content    text;
alter table public.content_items  add column if not exists area_id    uuid;
alter table public.content_items  add column if not exists tags       text[];
alter table public.content_items  add column if not exists media_url  text;
alter table public.content_items  add column if not exists status     text default 'draft';
alter table public.content_items  add column if not exists author_id  uuid;
alter table public.content_items  add column if not exists created_at timestamptz default now();
alter table public.content_items  add column if not exists updated_at timestamptz default now();

alter table public.events         add column if not exists description text;
alter table public.events         add column if not exists date        timestamptz;
alter table public.events         add column if not exists location    text;
alter table public.events         add column if not exists area_id     uuid;
alter table public.events         add column if not exists created_at  timestamptz default now();

alter table public.participants   add column if not exists event_id   uuid;
alter table public.participants   add column if not exists user_id    uuid;
alter table public.participants   add column if not exists status     text default 'registered';
alter table public.participants   add column if not exists created_at timestamptz default now();

alter table public.donors         add column if not exists email         text;
alter table public.donors         add column if not exists amount        numeric;
alter table public.donors         add column if not exists donation_date timestamptz default now();
alter table public.donors         add column if not exists notes         text;
alter table public.donors         add column if not exists created_at    timestamptz default now();

alter table public.impact_metrics add column if not exists value      numeric;
alter table public.impact_metrics add column if not exists unit       text;
alter table public.impact_metrics add column if not exists updated_at timestamptz default now();

-- ------------------------------------------------------------
-- 2. RLS activado en TODAS las tablas
-- ------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.areas          enable row level security;
alter table public.content_items  enable row level security;
alter table public.events         enable row level security;
alter table public.participants   enable row level security;
alter table public.donors         enable row level security;
alter table public.impact_metrics enable row level security;

-- ------------------------------------------------------------
-- 3. Funciones auxiliares de autorizaciÃ³n
--    SECURITY DEFINER = se ejecutan con permisos del owner y
--    saltan RLS. Evita la "recursiÃ³n infinita" en policies.
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','editor')
  );
$$;

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_staff() from public;
revoke all on function public.current_role() from public;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.is_staff() to authenticated, anon;
grant execute on function public.current_role() to authenticated;

-- ------------------------------------------------------------
-- 4. PolÃ­ticas RLS (drop + create = idempotente)
-- ------------------------------------------------------------

-- 4.0 Limpieza total de polÃ­ticas antiguas.
-- Si una versiÃ³n anterior del esquema dejÃ³ una polÃ­tica con otro nombre
-- (por ejemplo una que consulta public.profiles desde public.profiles),
-- RLS entra en "infinite recursion" y TODA la API devuelve 500.
-- Borrar todas las polÃ­ticas de estas tablas antes de recrearlas
-- garantiza que no queden restos problemÃ¡ticos.
do $$
declare
  pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'profiles','areas','content_items','events',
        'participants','donors','impact_metrics'
      )
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- profiles ---------------------------------------------------
drop policy if exists "users can view own profile"        on public.profiles;
drop policy if exists "users can create own profile"      on public.profiles;
drop policy if exists "users can update own profile"      on public.profiles;
drop policy if exists "admins can manage all profiles"    on public.profiles;

create policy "users can view own profile"
on public.profiles for select
to authenticated
using ( auth.uid() = id );

create policy "users can create own profile"
on public.profiles for insert
to authenticated
with check ( auth.uid() = id and role = 'usuario' );

create policy "users can update own profile"
on public.profiles for update
to authenticated
using ( auth.uid() = id )
with check ( auth.uid() = id and role = public.current_role() );

create policy "admins can manage all profiles"
on public.profiles for all
to authenticated
using ( public.is_admin() )
with check ( public.is_admin() );

-- areas ------------------------------------------------------
drop policy if exists "areas are publicly viewable"            on public.areas;
drop policy if exists "admins and editors can manage areas"    on public.areas;

create policy "areas are publicly viewable"
on public.areas for select
to anon, authenticated
using ( true );

create policy "admins and editors can manage areas"
on public.areas for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- content_items ----------------------------------------------
drop policy if exists "published content is publicly viewable"      on public.content_items;
drop policy if exists "authors can manage own items"                on public.content_items;
drop policy if exists "admins and editors can manage all content"   on public.content_items;

create policy "published content is publicly viewable"
on public.content_items for select
to anon, authenticated
using ( status = 'published' or author_id = auth.uid() or public.is_staff() );

create policy "authors can manage own items"
on public.content_items for all
to authenticated
using ( auth.uid() = author_id )
with check ( auth.uid() = author_id );

create policy "admins and editors can manage all content"
on public.content_items for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- events -----------------------------------------------------
drop policy if exists "events are publicly viewable"          on public.events;
drop policy if exists "admins and editors can manage events"  on public.events;

create policy "events are publicly viewable"
on public.events for select
to anon, authenticated
using ( true );

create policy "admins and editors can manage events"
on public.events for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- participants -----------------------------------------------
drop policy if exists "users can view own participations"     on public.participants;
drop policy if exists "users can register themselves"         on public.participants;
drop policy if exists "admins can manage all participations"  on public.participants;

create policy "users can view own participations"
on public.participants for select
to authenticated
using ( auth.uid() = user_id or public.is_admin() );

create policy "users can register themselves"
on public.participants for insert
to authenticated
with check ( auth.uid() = user_id );

create policy "admins can manage all participations"
on public.participants for all
to authenticated
using ( public.is_admin() )
with check ( public.is_admin() );

-- donors -----------------------------------------------------
drop policy if exists "admins can manage donors" on public.donors;

create policy "admins can manage donors"
on public.donors for all
to authenticated
using ( public.is_admin() )
with check ( public.is_admin() );

-- impact_metrics ---------------------------------------------
drop policy if exists "impact metrics are publicly viewable"          on public.impact_metrics;
drop policy if exists "admins and editors can manage impact metrics"  on public.impact_metrics;

create policy "impact metrics are publicly viewable"
on public.impact_metrics for select
to anon, authenticated
using ( true );

create policy "admins and editors can manage impact metrics"
on public.impact_metrics for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- ------------------------------------------------------------
-- 5. Trigger: crear fila en profiles al registrarse
--    Sin esto, profiles queda vacÃ­o y nadie puede ser admin.
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 6. Trigger: mantener updated_at
-- ------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_profiles_updated_at on public.profiles;
create trigger touch_profiles_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists touch_content_items_updated_at on public.content_items;
create trigger touch_content_items_updated_at
  before update on public.content_items
  for each row execute function public.touch_updated_at();

commit;


-- ============================================================
-- PLATAFORMA3 Â· MigraciÃ³n 002 Â· Datos iniciales (seed)
-- Idempotente: se puede ejecutar varias veces.
-- Ejecutar DESPUÃ‰S de 001_initial_schema.sql
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Las 4 Ã¡reas de la ONG
-- ------------------------------------------------------------
insert into public.areas (name, slug, description, color_accent) values
  ('Drones',   'drones',   'Carreras de espectÃ¡culo, circuitos, clases de manejo.',        '#22d3ee'),
  ('Ajedrez',  'ajedrez',  'Deporte cognitivo, programas educativos y neurociencia.',      '#f59e0b'),
  ('RobÃ³tica', 'robotica', 'Aplicada a la realidad cotidiana.',                            '#22c55e'),
  ('Cultura',  'cultura',  'Redes de conexiÃ³n cultural y conciencia global.',              '#e879f9')
on conflict do nothing;

-- ------------------------------------------------------------
-- 2. MÃ©tricas base por Ã¡rea (solo si no existen)
-- ------------------------------------------------------------
insert into public.impact_metrics (area_id, metric_name, value, unit)
select a.id, m.metric_name, 0, m.unit
from public.areas a
cross join (values
  ('Participantes activos', 'personas'),
  ('Eventos realizados',    'eventos'),
  ('Horas de formaciÃ³n',    'horas')
) as m(metric_name, unit)
where not exists (
  select 1 from public.impact_metrics im
  where im.area_id = a.id and im.metric_name = m.metric_name
);

commit;


-- ============================================================
-- PLATAFORMA3 Â· MigraciÃ³n 003 Â· Mensajes de contacto
-- Idempotente. Ejecutar despuÃ©s de 001 y 002.
-- ============================================================

begin;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz default now()
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- Cualquier visitante puede enviar un mensaje (solo INSERT).
drop policy if exists "anyone can send a contact message" on public.contact_messages;
create policy "anyone can send a contact message"
on public.contact_messages for insert
to anon, authenticated
with check (
  length(trim(name)) > 0
  and length(trim(email)) > 0
  and length(trim(message)) > 0
  and message not like '%<script%'
);

-- Solo el equipo puede leerlos desde el CRM.
drop policy if exists "staff can read contact messages" on public.contact_messages;
create policy "staff can read contact messages"
on public.contact_messages for select
to authenticated
using ( public.is_staff() );

-- Solo el equipo puede borrarlos.
drop policy if exists "staff can delete contact messages" on public.contact_messages;
create policy "staff can delete contact messages"
on public.contact_messages for delete
to authenticated
using ( public.is_staff() );

commit;
