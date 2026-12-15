/**
 * Capa de datos pública.
 *
 * Regla de oro: NINGUNA función de este archivo puede lanzar una excepción
 * ni bloquear el renderizado. Si Supabase no está configurado, no responde
 * o la tabla está vacía, devolvemos datos de respaldo para que la web
 * siempre se visualice.
 */

export interface AreaRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color_accent: string | null;
}

export interface MetricRow {
  id: string;
  area_id: string | null;
  metric_name: string;
  value: number | null;
  unit: string | null;
  areas?: { name: string; slug: string; color_accent: string | null } | null;
}

export interface ContentRow {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  area_id: string | null;
  tags: string[] | null;
  media_url: string | null;
  status: string;
  created_at: string;
  areas?: { name: string; slug: string; color_accent: string | null } | null;
}

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  location: string | null;
  area_id: string | null;
  areas?: { name: string; slug: string; color_accent: string | null } | null;
}

/** Tiempo máximo que esperamos a Supabase antes de usar el respaldo. */
const QUERY_TIMEOUT_MS = 6000;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

async function getClient() {
  if (!isSupabaseConfigured()) return null;
  try {
    const { createClient } = await import('@/lib/supabase/server');
    return await createClient();
  } catch {
    return null;
  }
}

/**
 * Ejecuta una consulta con timeout y sin propagar errores.
 * Devuelve null si algo falla o tarda demasiado.
 *
 * El resultado se tipa de forma laxa a propósito: sin tipos generados de la
 * base de datos, Supabase infiere las relaciones embebidas (areas) como
 * arrays, lo que rompería la compilación sin aportar seguridad real.
 */
async function safeQuery<T>(run: () => PromiseLike<unknown>): Promise<T | null> {
  try {
    const result: any = await Promise.race([
      Promise.resolve(run()),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), QUERY_TIMEOUT_MS)),
    ]);

    if (!result || result.error) return null;
    return (result.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export async function fetchAreas(): Promise<AreaRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<AreaRow[]>(() =>
    supabase
      .from('areas')
      .select('id, name, slug, description, color_accent')
      .order('name')
  );

  return data ?? [];
}

export async function fetchMetrics(): Promise<MetricRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<MetricRow[]>(() =>
    supabase
      .from('impact_metrics')
      .select('id, area_id, metric_name, value, unit, areas(name, slug, color_accent)')
      .order('metric_name')
  );

  return data ?? [];
}

export async function fetchPublishedContent(): Promise<ContentRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<ContentRow[]>(() =>
    supabase
      .from('content_items')
      .select(
        'id, title, slug, content, area_id, tags, media_url, status, created_at, areas(name, slug, color_accent)'
      )
      .eq('status', 'published')
      .order('created_at', { ascending: false })
  );

  return data ?? [];
}

export async function fetchUpcomingEvents(limit = 6): Promise<EventRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<EventRow[]>(() =>
    supabase
      .from('events')
      .select('id, title, description, date, location, area_id, areas(name, slug, color_accent)')
      .order('date', { ascending: true })
      .limit(limit)
  );

  return data ?? [];
}

/** Suma las métricas por nombre (ej. "Participantes activos" en todas las áreas). */
export function aggregateMetrics(metrics: MetricRow[]) {
  const totals = new Map<string, { name: string; value: number; unit: string }>();

  for (const metric of metrics) {
    const current = totals.get(metric.metric_name);
    const value = Number(metric.value ?? 0);

    if (current) {
      current.value += value;
    } else {
      totals.set(metric.metric_name, {
        name: metric.metric_name,
        value,
        unit: metric.unit ?? '',
      });
    }
  }

  return Array.from(totals.values());
}
