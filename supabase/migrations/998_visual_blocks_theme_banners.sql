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
