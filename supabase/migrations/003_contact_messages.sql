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
