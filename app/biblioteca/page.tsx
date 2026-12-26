import type { Metadata } from 'next';
import { LibraryExplorer, type LibraryItem } from '@/components/library/library-explorer';
import { fetchPublishedContent } from '@/lib/data';
import { extractExcerpt, parseBlocks } from '@/lib/content-blocks';

export const metadata: Metadata = {
  title: 'Biblioteca | PLATAFORMA3',
  description: 'Artículos y recursos de PLATAFORMA3 organizados por área de actividad.',
};

const FALLBACK_ITEMS: LibraryItem[] = [
  {
    id: 'fallback-drones',
    title: 'Introducción a los drones de espectáculo',
    excerpt:
      'Guía básica para entender cómo funcionan los drones de carreras y los circuitos iluminados.',
    area: 'Drones',
    areaColor: '#22d3ee',
    tags: ['drones', 'espectáculo', 'tecnología'],
  },
  {
    id: 'fallback-ajedrez',
    title: 'Ajedrez y neurociencia: el cerebro en movimiento',
    excerpt: 'Estudio sobre los beneficios cognitivos del ajedrez en programas educativos.',
    area: 'Ajedrez',
    areaColor: '#f59e0b',
    tags: ['ajedrez', 'neurociencia', 'educación'],
  },
  {
    id: 'fallback-robotica',
    title: 'Robótica aplicada al hogar',
    excerpt: 'Proyectos prácticos de robótica para resolver problemas cotidianos.',
    area: 'Robótica',
    areaColor: '#22c55e',
    tags: ['robótica', 'automatización', 'hogar'],
  },
  {
    id: 'fallback-cultura',
    title: 'Redes culturales y conciencia global',
    excerpt:
      'Cómo las redes de conexión cultural pueden generar conciencia global y cambio social.',
    area: 'Cultura',
    areaColor: '#e879f9',
    tags: ['cultura', 'ciudadanía', 'redes'],
  },
];

export default async function BibliotecaPage() {
  const rows = await fetchPublishedContent();

  const items: LibraryItem[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: extractExcerpt(row.content, parseBlocks(row.blocks)),
    area: row.areas?.name ?? 'General',
    areaColor: row.areas?.color_accent ?? '#22d3ee',
    tags: row.tags ?? [],
  }));

  return <LibraryExplorer items={items.length > 0 ? items : FALLBACK_ITEMS} />;
}
