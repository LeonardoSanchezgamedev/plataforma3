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
  blocks?: unknown;
  area_id: string | null;
  tags: string[] | null;
  media_url: string | null;
  status: string;
  created_at: string;
  updated_at?: string | null;
  areas?: { name: string; slug: string; color_accent: string | null } | null;
}

export interface HomepageBackgroundRow {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  active: boolean;
  created_at?: string | null;
}

export interface PopupBannerRow {
  id: string;
  title: string | null;
  image_url: string;
  link_url: string | null;
  position: 'bottom-right' | 'bottom-left' | 'bottom-center' | 'center';
  aspect_ratio: 'square' | 'video' | null;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface SiteSettingsRow {
  id: number;
  default_theme: 'dark' | 'navy';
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

  // select('*') funciona exista o no la columna blocks (migración 998).
  const data = await safeQuery<ContentRow[]>(() =>
    supabase
      .from('content_items')
      .select('*, areas(name, slug, color_accent)')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
  );

  return data ?? [];
}

export async function fetchContentBySlug(slug: string): Promise<ContentRow | null> {
  const supabase = await getClient();
  if (!supabase || !slug) return null;

  const data = await safeQuery<ContentRow>(() =>
    supabase
      .from('content_items')
      .select('*, areas(name, slug, color_accent)')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()
  );

  return data ?? null;
}

/** Fondos activos de la home (máximo 3, ordenados por display_order). */
export async function fetchHomepageBackgrounds(): Promise<HomepageBackgroundRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<HomepageBackgroundRow[]>(() =>
    supabase
      .from('homepage_backgrounds')
      .select('id, image_url, alt_text, display_order, active, created_at')
      .eq('active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true })
      .limit(3)
  );

  return (data ?? []).filter((row) => Boolean(row?.image_url)).slice(0, 3);
}

/** Popups activos dentro de su ventana de fechas; como máximo los 2 más recientes. */
export async function fetchActivePopups(): Promise<PopupBannerRow[]> {
  const supabase = await getClient();
  if (!supabase) return [];

  const data = await safeQuery<PopupBannerRow[]>(() =>
    supabase
      .from('popup_banners')
      .select('id, title, image_url, link_url, position, aspect_ratio, active, starts_at, ends_at, created_at')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .limit(20)
  );

  if (!data) return [];
  const now = Date.now();
  return data
    .filter((popup) => {
      if (!popup?.image_url) return false;
      const starts = popup.starts_at ? Date.parse(popup.starts_at) : null;
      const ends = popup.ends_at ? Date.parse(popup.ends_at) : null;
      if (starts !== null && !Number.isNaN(starts) && starts > now) return false;
      if (ends !== null && !Number.isNaN(ends) && ends < now) return false;
      return true;
    })
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 2);
}

/** Tema por defecto del sitio (respaldo si el usuario no tiene preferencia). */
export async function fetchSiteSettings(): Promise<SiteSettingsRow> {
  const fallback: SiteSettingsRow = { id: 1, default_theme: 'dark' };
  const supabase = await getClient();
  if (!supabase) return fallback;

  const data = await safeQuery<{ default_theme?: string }>(() =>
    supabase.from('site_settings').select('default_theme').eq('id', 1).maybeSingle()
  );

  if (data?.default_theme === 'navy') return { id: 1, default_theme: 'navy' };
  return fallback;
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
