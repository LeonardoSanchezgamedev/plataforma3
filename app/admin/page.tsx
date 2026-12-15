'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Users,
  FileText,
  Calendar,
  CreditCard,
  Mail,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { getDashboardStats, type DashboardStats } from '@/actions/dashboard';
import { AdminHeader, ErrorBanner } from '@/components/admin/ui';

const EMPTY: DashboardStats = {
  users: 0,
  content: 0,
  events: 0,
  donors: 0,
  messages: 0,
  areas: 0,
};

const CARD_DEFINITIONS = [
  { key: 'users' as const, label: 'Usuarios registrados', icon: Users, color: '#22d3ee', href: '/admin/users' },
  { key: 'content' as const, label: 'Contenido publicado', icon: FileText, color: '#f59e0b', href: '/admin/content' },
  { key: 'events' as const, label: 'Eventos', icon: Calendar, color: '#22c55e', href: '/admin/events' },
  { key: 'donors' as const, label: 'Donantes', icon: CreditCard, color: '#e879f9', href: '/admin/donors' },
  { key: 'messages' as const, label: 'Mensajes recibidos', icon: Mail, color: '#38bdf8', href: '/admin/messages' },
  { key: 'areas' as const, label: 'Áreas de actividad', icon: Layers, color: '#a78bfa', href: '/admin/areas' },
];

const QUICK_ACTIONS = [
  { href: '/admin/areas', label: 'Gestionar actividad y áreas' },
  { href: '/admin/content', label: 'Publicar contenido en la biblioteca' },
  { href: '/admin/events', label: 'Crear un evento' },
  { href: '/admin/impact-metrics', label: 'Actualizar métricas de impacto' },
  { href: '/admin/ayuda', label: 'Ver la guía de uso del CRM' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then((result) => {
        setStats(result.data);
        setError(result.error ?? '');
      })
      .catch(() => setError('No se pudieron cargar las estadísticas.'));
  }, []);

  return (
    <div className="space-y-10 max-w-7xl">
      <AdminHeader
        title="Panel de Administración"
        description="Gestiona el contenido, la actividad, los eventos y los usuarios de PLATAFORMA3."
      />

      <ErrorBanner message={error} />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CARD_DEFINITIONS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.key}
              href={card.href}
              className="glass-panel rounded-3xl p-8 transition-all duration-300 hover:border-white/20"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
                style={{
                  backgroundColor: `${card.color}15`,
                  color: card.color,
                  boxShadow: `0 0 25px ${card.color}25`,
                }}
              >
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="text-3xl md:text-4xl font-bold text-text-primary mb-2 tracking-tight">
                {stats[card.key]}
              </div>
              <div className="text-text-secondary font-light text-sm">{card.label}</div>
            </Link>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass-panel rounded-3xl p-8">
          <h2 className="font-bold text-text-primary mb-6">Acciones rápidas</h2>
          <div className="space-y-3">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between p-5 rounded-2xl border border-white/10 text-text-secondary hover:text-accent-drones hover:bg-white/5 hover:border-accent-drones/30 transition-all duration-300"
              >
                <span>{action.label}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-8">
          <h2 className="font-bold text-text-primary mb-6">Cómo funciona</h2>
          <ol className="space-y-4 text-sm text-text-secondary font-light list-decimal list-inside">
            <li>Entra con tu cuenta de administrador en <strong className="text-text-primary">/login</strong>.</li>
            <li>Todo lo que edites aquí se refleja en la web pública al instante.</li>
            <li>Las áreas nuevas aparecen como pestañas en <strong className="text-text-primary">/actividad</strong>.</li>
            <li>El contenido publicado aparece en <strong className="text-text-primary">/biblioteca</strong>.</li>
            <li>Las métricas alimentan <strong className="text-text-primary">/impacto</strong>.</li>
          </ol>
          <Link
            href="/admin/ayuda"
            className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-accent-drones hover:underline"
          >
            Leer la guía completa <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
