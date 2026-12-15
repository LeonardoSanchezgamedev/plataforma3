---
name: supabase-rls-patterns
description: Usa este skill cuando definas el esquema de base de datos de Supabase y sus políticas de Row Level Security (RLS). Cubre tablas: profiles, areas, content_items, events, participants, donors, impact_metrics. Incluye SQL de ejemplo con ALTER TABLE ENABLE ROW LEVEL SECURITY y políticas específicas por tabla.
---

# Skill: Supabase RLS Patterns

## Tablas y Esquema

### 1. profiles

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  avatar_url text,
  role text check (role in ('admin','editor','usuario')) default 'usuario',
  bio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

### 2. areas

create table areas (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text,
  color_accent text,
  created_at timestamptz default now()
);

### 3. content_items

create table content_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  content text,
  area_id uuid references areas(id) on delete set null,
  tags text[],
  media_url text,
  status text check (status in ('draft','published')) default 'draft',
  author_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

### 4. events

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date timestamptz,
  location text,
  area_id uuid references areas(id) on delete set null,
  created_at timestamptz default now()
);

### 5. participants

create table participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  status text check (status in ('registered','attended')) default 'registered',
  created_at timestamptz default now(),
  unique (event_id, user_id)
);

### 6. donors

create table donors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  amount numeric,
  donation_date timestamptz default now(),
  notes text,
  created_at timestamptz default now()
);

### 7. impact_metrics

create table impact_metrics (
  id uuid primary key default gen_random_uuid(),
  area_id uuid references areas(id) on delete cascade,
  metric_name text not null,
  value numeric,
  unit text,
  updated_at timestamptz default now()
);

## Habilitar RLS en Todas las Tablas

alter table profiles enable row level security;
alter table areas enable row level security;
alter table content_items enable row level security;
alter table events enable row level security;
alter table participants enable row level security;
alter table donors enable row level security;
alter table impact_metrics enable row level security;

## Políticas RLS

### profiles — cada usuario solo su registro

create policy "users can view own profile"
on profiles for select
using ( auth.uid() = id );

create policy "users can update own profile"
on profiles for update
using ( auth.uid() = id );

create policy "admins can manage all profiles"
on profiles for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  )
);

### areas — lectura pública, escritura solo admin/editor

create policy "areas are publicly viewable"
on areas for select
using ( true );

create policy "admins and editors can manage areas"
on areas for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','editor')
  )
);

### content_items — lectura pública solo si status='published'

create policy "published content is publicly viewable"
on content_items for select
using ( status = 'published' );

create policy "authors can manage own items"
on content_items for all
using ( auth.uid() = author_id );

create policy "admins and editors can manage all content"
on content_items for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','editor')
  )
);

### events — lectura pública, escritura solo admin/editor

create policy "events are publicly viewable"
on events for select
using ( true );

create policy "admins and editors can manage events"
on events for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','editor')
  )
);

### participants — solo admin; usuarios pueden ver sus propias inscripciones

create policy "users can view own participations"
on participants for select
using ( auth.uid() = user_id );

create policy "admins can manage all participations"
on participants for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  )
);

### donors — solo admin

create policy "admins can manage donors"
on donors for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  )
);

### impact_metrics — lectura pública, escritura solo admin/editor

create policy "impact metrics are publicly viewable"
on impact_metrics for select
using ( true );

create policy "admins and editors can manage impact metrics"
on impact_metrics for all
using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','editor')
  )
);

## Reglas de Uso

1. Todas las tablas deben tener ALTER TABLE ... ENABLE ROW LEVEL SECURITY;.
2. Lectura pública solo en tablas no sensibles (areas, events, content_items publicados, impact_metrics).
3. donors y participants solo accesibles por admin.
4. profiles: cada usuario solo gestiona su propio registro.
5. Usa auth.uid() para referenciar al usuario autenticado.
