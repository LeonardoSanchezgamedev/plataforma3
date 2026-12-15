import type { Metadata } from 'next';
import { ActivityView } from '@/components/areas/activity-view';
import { buildAreas, getActivityAreas } from '@/lib/areas';
import { fetchAreas } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Actividad — Drones, Ajedrez y Robótica | PLATAFORMA3',
  description:
    'Drones, ajedrez y robótica reunidos en una sola sección. Programas, escuelas y competiciones de PLATAFORMA3.',
};

export default async function ActividadPage() {
  const areas = getActivityAreas(buildAreas(await fetchAreas()));

  return <ActivityView areas={areas} current={areas[0]} />;
}
