import type { MetadataRoute } from 'next';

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

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.7,
  }));
}
