insert into areas (name, slug, description, color_accent) values
  ('Drones', 'drones', 'Carreras de espectáculo, circuitos, clases de manejo.', '#22d3ee'),
  ('Ajedrez', 'ajedrez', 'Deporte cognitivo, programas educativos y neurociencia.', '#f59e0b'),
  ('Robótica', 'robotica', 'Aplicada a la realidad cotidiana.', '#22c55e'),
  ('Cultura', 'cultura', 'Redes de conexión cultural y conciencia global.', '#e879f9');

insert into impact_metrics (area_id, metric_name, value, unit, updated_at)
select id, 'Participantes activos', 0, 'personas', now() from areas;

insert into impact_metrics (area_id, metric_name, value, unit, updated_at)
select id, 'Eventos realizados', 0, 'eventos', now() from areas;

insert into impact_metrics (area_id, metric_name, value, unit, updated_at)
select id, 'Horas de formación', 0, 'horas', now() from areas;
