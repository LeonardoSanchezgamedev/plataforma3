import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ActivityView } from '@/components/areas/activity-view';
import { buildAreas, getActivityAreas } from '@/lib/areas';
import { fetchAreas } from '@/lib/data';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const areas = getActivityAreas(buildAreas(await fetchAreas()));
  const area = areas.find((a) => a.slug === slug);

  if (!area) {
    return {
      title: 'Actividad | PLATAFORMA3',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${area.name} — Actividad | PLATAFORMA3`,
    description: area.description,
  };
}

export default async function ActividadAreaPage({ params }: PageProps) {
  const { slug } = await params;

  // Cultura tiene su propia sección independiente.
  if (slug === 'cultura') redirect('/cultura');

  const areas = getActivityAreas(buildAreas(await fetchAreas()));
  const current = areas.find((a) => a.slug === slug);

  if (!current) notFound();

  return <ActivityView areas={areas} current={current} />;
}
