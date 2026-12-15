import type { Metadata } from 'next';
import { ActivityView } from '@/components/areas/activity-view';
import { buildAreas, getCultureArea } from '@/lib/areas';
import { fetchAreas } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Cultura | PLATAFORMA3',
  description:
    'Redes de conexión cultural, arte comunitario y ciudadanía global en PLATAFORMA3.',
};

export default async function CulturaPage() {
  const areas = buildAreas(await fetchAreas());

  return <ActivityView areas={areas} current={getCultureArea(areas)} showTabs={false} />;
}
