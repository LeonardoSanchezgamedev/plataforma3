'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Layout,
  Layers,
  File,
  Calendar,
  BarChart3,
  Users,
  CreditCard,
  Settings,
  LogOut,
  ChevronRight,
  Mail,
  HelpCircle,
  Palette,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: Layout },
  { href: '/admin/areas', label: 'Actividad', icon: Layers },
  { href: '/admin/content', label: 'Contenido', icon: File },
  { href: '/admin/events', label: 'Eventos', icon: Calendar },
  { href: '/admin/impact-metrics', label: 'Métricas', icon: BarChart3 },
  { href: '/admin/donors', label: 'Donantes', icon: CreditCard },
  { href: '/admin/participants', label: 'Participantes', icon: Users },
  { href: '/admin/messages', label: 'Mensajes', icon: Mail },
  { href: '/admin/users', label: 'Usuarios', icon: Settings },
  { href: '/admin/apariencia', label: 'Apariencia', icon: Palette },
  { href: '/admin/ayuda', label: 'Guía de uso', icon: HelpCircle },
];

export function AdminShell({
  children,
  email,
  role,
  configured,
}: {
  children: React.ReactNode;
  email: string | null;
  role: string | null;
  configured: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // ignorar
    }
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background relative">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/5 transition-all duration-300 ${
          isCollapsed ? 'w-16' : ''
        } glass-nav`}
      >
        <div className="flex items-center justify-between h-16 px-4">
          {!isCollapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-accent-drones flex items-center justify-center text-black font-bold text-lg shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                P3
              </div>
              <span className="font-bold text-lg text-text-primary tracking-tighter">CRM</span>
            </Link>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-3 text-text-secondary hover:text-text-primary rounded-xl hover:bg-white/5"
            aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <ChevronRight className={`w-5 h-5 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="mt-4 space-y-1 overflow-y-auto max-h-[calc(100vh-12rem)]">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 ${
                  isActive
                    ? 'bg-accent-drones/15 text-accent-drones border border-accent-drones/30 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5 hover:border-white/10 border-transparent'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-5 h-5 ${isCollapsed ? 'mx-auto' : ''}`} aria-hidden="true" />
                {!isCollapsed && <span className="text-sm font-bold">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-white/5">
          {!isCollapsed && (
            <div className="mb-3 px-2">
              <p className="text-xs text-text-muted truncate">{email ?? 'Sin sesión'}</p>
              <p className="text-[10px] uppercase tracking-wider text-accent-drones font-bold">
                {role ?? 'invitado'}
              </p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 w-full px-5 py-3.5 rounded-2xl text-red-400 font-bold hover:bg-red-500/10 hover:border-red-500/20 border border-transparent transition-all duration-300"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            {!isCollapsed && <span className="text-sm">Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      <div className={`transition-all duration-300 ${isCollapsed ? 'md:pl-16' : 'md:pl-64'}`}>
        <main className="min-h-screen pt-8 px-4 md:px-6 pb-12">
          {!configured && (
            <div
              role="alert"
              className="mb-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-sm font-light"
            >
              <strong className="font-bold">Supabase no está configurado.</strong> Añade
              <code className="mx-1 px-1.5 py-0.5 rounded bg-black/40">NEXT_PUBLIC_SUPABASE_URL</code>
              y
              <code className="mx-1 px-1.5 py-0.5 rounded bg-black/40">
                NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
              </code>
              en Vercel para activar el CRM. Mientras tanto verás el panel en modo demostración.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
