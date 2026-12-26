import type { Metadata } from 'next';
import { AppearanceManager } from '@/components/admin/appearance-manager';

export const metadata: Metadata = {
  title: 'Apariencia | CRM PLATAFORMA3',
  description: 'Gestiona fondos de la home, popups flotantes y el tema por defecto.',
};

export default function AparienciaPage() {
  return <AppearanceManager />;
}
