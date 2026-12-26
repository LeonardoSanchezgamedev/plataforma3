import type { MetadataRoute } from 'next';
import { fetchPublishedContent } from '@/lib/data';

// El sitemap incluye los artículos publicados de la biblioteca, que cambian
// desde el CRM sin volver a desplegar: se genera en cada petición.
export const dynamic = 'force-dynamic';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://plataforma3-theta.vercel.app';

const ROUTES = [
  '',
  '/actividad',
  '/actividad/drones',
  '/actividad/ajedrez',
  '/actividad/robotica',
  '/cultura',
  '/plataforma3',
  '/biblioteca',
  '/impacto',
  '/sostenibilidad',
  '/contacto',
  '/privacidad',
  '/accesibilidad',
];

function safeDate(value: string | null | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.7,
  }));

  let articleEntries: MetadataRoute.Sitemap = [];
  try {
    const rows = await fetchPublishedContent();
    articleEntries = rows
      .filter((row) => Boolean(row?.slug))
      .map((row) => ({
        url: `${baseUrl}/biblioteca/${encodeURIComponent(row.slug)}`,
        lastModified: safeDate(row.updated_at ?? row.created_at, lastModified),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
  } catch {
    // Si Supabase no responde, el sitemap sigue incluyendo las rutas fijas.
  }

  return [...staticEntries, ...articleEntries];
}
