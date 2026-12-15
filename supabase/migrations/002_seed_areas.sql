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
