'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { Monitor, Layout, File, Calendar, BarChart3, Users, CreditCard, Settings, LogOut, ChevronRight } from 'lucide-react';

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: Layout },
  { href: '/admin/content', label: 'Contenido', icon: File },
  { href: '/admin/events', label: 'Eventos', icon: Calendar },
  { href: '/admin/impact-metrics', label: 'Métricas', icon: BarChart3 },
  { href: '/admin/donors', label: 'Donantes', icon: CreditCard },
  { href: '/admin/participants', label: 'Participantes', icon: Users },
  { href: '/admin/users', label: 'Usuarios', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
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
            <>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-accent-drones flex items-center justify-center text-black font-bold text-lg shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                  P3
                </div>
                <span className="font-bold text-lg text-text-primary tracking-tighter">PLATAFORMA3</span>
              </div>
            </>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-3 text-text-secondary hover:text-text-primary rounded-xl hover:bg-white/5"
            aria-label="Colapsar menú"
          >
            <ChevronRight className={`w-5 h-5 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="mt-6 space-y-1">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                  isActive
                    ? 'bg-accent-drones/15 text-accent-drones border border-accent-drones/30 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5 hover:border-white/10 border-transparent'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-5 h-5 ${isCollapsed ? 'mx-auto' : ''}`} />
                {!isCollapsed && <span className="text-sm font-bold">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 w-full px-5 py-4 rounded-2xl text-red-400 font-bold hover:bg-red-500/10 hover:border-red-500/20 border border-transparent transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
            {!isCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      <div className={`md:pl-64 ${isCollapsed ? 'md:pl-16' : ''}`}>
        <main className="min-h-screen pt-16 px-6 pb-12">{children}</main>
      </div>
    </div>
  );
}
