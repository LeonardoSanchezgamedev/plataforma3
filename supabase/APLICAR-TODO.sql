-- ============================================================
-- PLATAFORMA3 · APLICAR-TODO.sql
-- Archivo único con TODAS las migraciones (001 + 002 + 003 + 998).
-- Idempotente: se puede pegar y ejecutar varias veces en el SQL Editor
-- de Supabase sin perder datos ni romper nada.
-- Repara además tablas creadas a medias por versiones anteriores.
-- Generado automáticamente desde supabase/migrations/*.sql
-- ============================================================



-- ============================================================
-- 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- PLATAFORMA3 · Migración 001 · Esquema inicial + RLS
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
-- 1.1 Reparación de columnas
-- Si las tablas ya existían de una versión anterior con otro diseño,
-- esto garantiza que estén todas las columnas que usa la web.
-- (No borra datos: sólo añade lo que falte.)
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
-- 3. Funciones auxiliares de autorización
--    SECURITY DEFINER = se ejecutan con permisos del owner y
--    saltan RLS. Evita la "recursión infinita" en policies.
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
-- 4. Políticas RLS (drop + create = idempotente)
-- ------------------------------------------------------------

-- 4.0 Limpieza total de políticas antiguas.
-- Si una versión anterior del esquema dejó una política con otro nombre
-- (por ejemplo una que consulta public.profiles desde public.profiles),
-- RLS entra en "infinite recursion" y TODA la API devuelve 500.
-- Borrar todas las políticas de estas tablas antes de recrearlas
-- garantiza que no queden restos problemáticos.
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
--    Sin esto, profiles queda vacío y nadie puede ser admin.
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
-- 002_seed_areas.sql
-- ============================================================

-- ============================================================
-- PLATAFORMA3 · Migración 002 · Datos iniciales (seed)
-- Idempotente: se puede ejecutar varias veces.
-- Ejecutar DESPUÉS de 001_initial_schema.sql
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Las 4 áreas de la ONG
-- ------------------------------------------------------------
insert into public.areas (name, slug, description, color_accent) values
  ('Drones',   'drones',   'Carreras de espectáculo, circuitos, clases de manejo.',        '#22d3ee'),
  ('Ajedrez',  'ajedrez',  'Deporte cognitivo, programas educativos y neurociencia.',      '#f59e0b'),
  ('Robótica', 'robotica', 'Aplicada a la realidad cotidiana.',                            '#22c55e'),
  ('Cultura',  'cultura',  'Redes de conexión cultural y conciencia global.',              '#e879f9')
on conflict do nothing;

-- ------------------------------------------------------------
-- 2. Métricas base por área (solo si no existen)
-- ------------------------------------------------------------
insert into public.impact_metrics (area_id, metric_name, value, unit)
select a.id, m.metric_name, 0, m.unit
from public.areas a
cross join (values
  ('Participantes activos', 'personas'),
  ('Eventos realizados',    'eventos'),
  ('Horas de formación',    'horas')
) as m(metric_name, unit)
where not exists (
  select 1 from public.impact_metrics im
  where im.area_id = a.id and im.metric_name = m.metric_name
);

commit;


-- ============================================================
-- 003_contact_messages.sql
-- ============================================================

-- ============================================================
-- PLATAFORMA3 · Migración 003 · Mensajes de contacto
-- Idempotente. Ejecutar después de 001 y 002.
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


-- ============================================================
-- 998_visual_blocks_theme_banners.sql
-- ============================================================

-- ============================================================
-- PLATAFORMA3 · Migración 998 · Bloques visuales, temas, fondos y popups
-- Idempotente: se puede ejecutar varias veces sin romper nada.
-- Ejecutar en: Supabase Dashboard > SQL Editor > New query
-- (o pegar el contenido de APLICAR-TODO.sql)
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 0. Extensiones, permisos base y funciones auxiliares
--    (idempotente: también funciona si se ejecuta sola sobre una
--    base de datos que ya tenía las migraciones 001-003)
-- ------------------------------------------------------------
create extension if not exists "pgcrypto";

grant usage on schema public to anon, authenticated, service_role;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated, anon;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- 1. Nuevas columnas (y normalización si ya existían a medias)
-- ------------------------------------------------------------
alter table public.profiles
  add column if not exists theme_preference text default 'dark';

-- Limpia valores nulos o inválidos antes de asegurar el CHECK.
update public.profiles
  set theme_preference = 'dark'
  where theme_preference is null
     or theme_preference not in ('dark', 'navy');

alter table public.profiles
  alter column theme_preference set default 'dark';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_theme_preference_check'
  ) then
    alter table public.profiles
      add constraint profiles_theme_preference_check
      check (theme_preference in ('dark', 'navy'));
  end if;
end $$;

alter table public.content_items
  add column if not exists blocks jsonb not null default '[]'::jsonb;

-- Si la columna blocks ya existía (nullable o sin default) la completamos.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'content_items'
      and column_name = 'blocks' and data_type = 'jsonb'
  ) then
    update public.content_items set blocks = '[]'::jsonb where blocks is null;
    execute 'alter table public.content_items alter column blocks set default ''[]''::jsonb';
    execute 'alter table public.content_items alter column blocks set not null';
  end if;
end $$;

-- ------------------------------------------------------------
-- 2. Tablas nuevas
-- ------------------------------------------------------------
create table if not exists public.homepage_backgrounds (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_text text not null default '',
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.popup_banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  link_url text,
  position text not null default 'bottom-right'
    check (position in ('bottom-right', 'bottom-left', 'bottom-center', 'center')),
  aspect_ratio text
    check (aspect_ratio is null or aspect_ratio in ('square', 'video')),
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  default_theme text not null default 'dark'
    check (default_theme in ('dark', 'navy')),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, default_theme)
values (1, 'dark')
on conflict (id) do nothing;

-- 2.1 Reparación de tablas creadas con una versión anterior o parcial
--     (create table if not exists no añade columnas a tablas existentes)
alter table public.homepage_backgrounds add column if not exists alt_text text not null default '';
alter table public.homepage_backgrounds add column if not exists display_order integer not null default 0;
alter table public.homepage_backgrounds add column if not exists active boolean not null default true;
alter table public.homepage_backgrounds add column if not exists created_at timestamptz not null default now();
alter table public.homepage_backgrounds add column if not exists updated_at timestamptz not null default now();

alter table public.popup_banners add column if not exists title text;
alter table public.popup_banners add column if not exists link_url text;
alter table public.popup_banners add column if not exists position text not null default 'bottom-right';
alter table public.popup_banners add column if not exists aspect_ratio text;
alter table public.popup_banners add column if not exists active boolean not null default true;
alter table public.popup_banners add column if not exists starts_at timestamptz;
alter table public.popup_banners add column if not exists ends_at timestamptz;
alter table public.popup_banners add column if not exists created_at timestamptz not null default now();
alter table public.popup_banners add column if not exists updated_at timestamptz not null default now();

update public.popup_banners
  set position = 'bottom-right'
  where position is null
     or position not in ('bottom-right', 'bottom-left', 'bottom-center', 'center');

update public.popup_banners
  set aspect_ratio = null
  where aspect_ratio is not null
    and aspect_ratio not in ('square', 'video');

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'popup_banners_position_check'
  ) then
    alter table public.popup_banners
      add constraint popup_banners_position_check
      check (position in ('bottom-right', 'bottom-left', 'bottom-center', 'center'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'popup_banners_aspect_ratio_check'
  ) then
    alter table public.popup_banners
      add constraint popup_banners_aspect_ratio_check
      check (aspect_ratio is null or aspect_ratio in ('square', 'video'));
  end if;
end $$;

create index if not exists homepage_backgrounds_order_idx
  on public.homepage_backgrounds (display_order asc, created_at asc);
create index if not exists homepage_backgrounds_active_idx
  on public.homepage_backgrounds (active);
create index if not exists popup_banners_active_created_idx
  on public.popup_banners (active, created_at desc);

-- ------------------------------------------------------------
-- 3. RLS
-- ------------------------------------------------------------
alter table public.homepage_backgrounds enable row level security;
alter table public.popup_banners         enable row level security;
alter table public.site_settings         enable row level security;

-- homepage_backgrounds ---------------------------------------
-- Limpieza de políticas con nombres de versiones anteriores (evita duplicados).
drop policy if exists "bg publicly viewable" on public.homepage_backgrounds;
drop policy if exists "staff manage bg"       on public.homepage_backgrounds;

drop policy if exists "active backgrounds are publicly viewable"   on public.homepage_backgrounds;
drop policy if exists "staff can manage homepage backgrounds"      on public.homepage_backgrounds;

create policy "active backgrounds are publicly viewable"
on public.homepage_backgrounds for select
to anon, authenticated
using ( active = true );

create policy "staff can manage homepage backgrounds"
on public.homepage_backgrounds for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- popup_banners ----------------------------------------------
-- Limpieza de políticas con nombres de versiones anteriores (evita duplicados).
drop policy if exists "popups publicly viewable" on public.popup_banners;
drop policy if exists "staff manage popups"       on public.popup_banners;

drop policy if exists "active popups are publicly viewable"  on public.popup_banners;
drop policy if exists "staff can manage popup banners"        on public.popup_banners;

create policy "active popups are publicly viewable"
on public.popup_banners for select
to anon, authenticated
using (
  active = true
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at >= now())
);

create policy "staff can manage popup banners"
on public.popup_banners for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- site_settings ----------------------------------------------
drop policy if exists "site settings are publicly readable"  on public.site_settings;
drop policy if exists "staff can manage site settings"       on public.site_settings;

create policy "site settings are publicly readable"
on public.site_settings for select
to anon, authenticated
using ( true );

create policy "staff can manage site settings"
on public.site_settings for all
to authenticated
using ( public.is_staff() )
with check ( public.is_staff() );

-- ------------------------------------------------------------
-- 4. Triggers updated_at
-- ------------------------------------------------------------
drop trigger if exists touch_homepage_backgrounds_updated_at on public.homepage_backgrounds;
create trigger touch_homepage_backgrounds_updated_at
  before update on public.homepage_backgrounds
  for each row execute function public.touch_updated_at();

drop trigger if exists touch_popup_banners_updated_at on public.popup_banners;
create trigger touch_popup_banners_updated_at
  before update on public.popup_banners
  for each row execute function public.touch_updated_at();

drop trigger if exists touch_site_settings_updated_at on public.site_settings;
create trigger touch_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------
-- 5. GRANTs (RLS sigue siendo la que decide qué filas se ven)
--    Repara también errores 42501 "permission denied for table"
-- ------------------------------------------------------------
grant select on public.areas, public.impact_metrics, public.events,
  public.content_items, public.homepage_backgrounds, public.popup_banners,
  public.site_settings
  to anon, authenticated;

grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to authenticated, service_role;

-- ------------------------------------------------------------
-- 6. Storage: bucket público "media" para imágenes, GIF y modelos 3D
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  31457280,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime',
    'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/x-wav',
    'model/gltf-binary', 'model/gltf+json', 'application/octet-stream'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'storage' and table_name = 'objects'
  ) then
    -- Limpieza de políticas con nombres de versiones anteriores (evita duplicados).
    execute 'drop policy if exists "media is publicly readable" on storage.objects';
    execute 'drop policy if exists "staff can upload media" on storage.objects';
    execute 'drop policy if exists "staff can update media" on storage.objects';
    execute 'drop policy if exists "staff can delete media" on storage.objects';

    execute 'drop policy if exists "media: public read" on storage.objects';
    execute 'create policy "media: public read" on storage.objects for select to anon, authenticated using (bucket_id = ''media'')';

    execute 'drop policy if exists "media: staff upload" on storage.objects';
    execute 'create policy "media: staff upload" on storage.objects for insert to authenticated with check (bucket_id = ''media'' and public.is_staff())';

    execute 'drop policy if exists "media: staff update" on storage.objects';
    execute 'create policy "media: staff update" on storage.objects for update to authenticated using (bucket_id = ''media'' and public.is_staff()) with check (bucket_id = ''media'' and public.is_staff())';

    execute 'drop policy if exists "media: staff delete" on storage.objects';
    execute 'create policy "media: staff delete" on storage.objects for delete to authenticated using (bucket_id = ''media'' and public.is_staff())';
  end if;
exception when others then
  -- Si el rol ejecutor no puede tocar storage.objects, no abortamos el resto
  -- de la migración (el bucket ya queda creado arriba).
  raise notice 'No se pudieron crear las políticas de storage.objects: %', sqlerrm;
end $$;

commit;
