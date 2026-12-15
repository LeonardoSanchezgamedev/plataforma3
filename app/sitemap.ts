import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://plataforma3.org';

  const staticRoutes = [
    '',
    '/plataforma3',
    '/areas',
    '/biblioteca',
    '/impacto',
    '/sostenibilidad',
    '/contacto',
    '/privacidad',
    '/accesibilidad',
  ];

  const areas = ['drones', 'ajedrez', 'robotica', 'cultura'];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    })),
    ...areas.map((slug) => ({
      url: `${baseUrl}/areas/${slug}`,
      lastModified: new Date(),
    })),
  ];
}
