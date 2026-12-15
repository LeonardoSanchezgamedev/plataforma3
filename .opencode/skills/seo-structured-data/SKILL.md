---
name: seo-structured-data
description: Usa este skill cuando configures SEO y datos estructurados en PLATAFORMA3: metadatos por página, Schema.org (Organization, Article, Event), sitemap dinámico y robots.txt. Aplica Next.js metadata API.
---

# Skill: SEO Structured Data

## Metadatos por Página (Next.js metadata API)

Usa el objeto metadata o la función generateMetadata en cada página:

export const metadata = {
  title: 'PLATAFORMA3 — Conocimiento para el desarrollo global',
  description: 'ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.',
  openGraph: {
    title: 'PLATAFORMA3',
    description: 'ONG de desarrollo global',
    images: ['/og-image.jpg'],
  },
};

Para páginas dinámicas (áreas, artículos):

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const item = await getContentItem(params.slug);
  return {
    title: item.title,
    description: item.content.slice(0, 160),
    openGraph: {
      images: [item.media_url],
    },
  };
}

## Schema.org

Organization (inicio):
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "PLATAFORMA3",
  "url": "https://plataforma3.org",
  "logo": "https://plataforma3.org/logo.png",
  "description": "ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.",
  "sameAs": [
    "https://twitter.com/plataforma3",
    "https://instagram.com/plataforma3"
  ]
}

Article (artículos de biblioteca):
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Título del artículo",
  "author": { "@type": "Person", "name": "Autor" },
  "datePublished": "2026-01-01",
  "image": "https://plataforma3.org/imagen.jpg",
  "publisher": { "@type": "Organization", "name": "PLATAFORMA3" }
}

Event (eventos):
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Nombre del evento",
  "startDate": "2026-03-15T10:00:00",
  "location": { "@type": "Place", "name": "Lugar" },
  "image": "https://plataforma3.org/evento.jpg"
}

## Sitemap Dinámico

Crea app/sitemap.ts:

import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const areas = ['drones', 'ajedrez', 'robotica', 'cultura'];
  const pages = areas.map((slug) => ({
    url: `https://plataforma3.org/areas/${slug}`,
    lastModified: new Date(),
  }));

  return [
    { url: 'https://plataforma3.org', lastModified: new Date() },
    { url: 'https://plataforma3.org/plataforma3', lastModified: new Date() },
    { url: 'https://plataforma3.org/biblioteca', lastModified: new Date() },
    { url: 'https://plataforma3.org/impacto', lastModified: new Date() },
    { url: 'https://plataforma3.org/contacto', lastModified: new Date() },
    ...pages,
  ];
}

## Robots.txt

Crea app/robots.ts:

import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://plataforma3.org/sitemap.xml',
  };
}

## Reglas de Uso

1. Cada página debe tener title y description únicos.
2. Usa Schema.org Organization en el inicio, Article en biblioteca, Event en eventos.
3. Sitemap y robots.txt dinámicos mediante Route Handlers especiales de Next.js.
4. Open Graph para compartir en redes sociales.
5. URLs canónicas para evitar contenido duplicado.
