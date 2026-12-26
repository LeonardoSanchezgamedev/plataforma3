'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Activity, Palette, BookOpen, BarChart3, Mail, LogOut, User, Menu, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { ThemeToggle, ThemeToggleMenuItem } from '@/components/ui/theme-toggle';

const navItems = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/actividad', label: 'Actividad', icon: Activity },
  { href: '/cultura', label: 'Cultura', icon: Palette },
  { href: '/biblioteca', label: 'Biblioteca', icon: BookOpen },
  { href: '/impacto', label: 'Impacto', icon: BarChart3 },
  { href: '/contacto', label: 'Contacto', icon: Mail },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // Supabase es opcional: si no hay claves configuradas, la web sigue funcionando.
    let unsubscribe: (() => void) | undefined;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setHasSession(Boolean(session));
      });
      supabase.auth.getSession().then(({ data: { session } }) => {
        setHasSession(Boolean(session));
      }).catch(() => {});
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      setHasSession(false);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe?.();
    };
  }, []);

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // ignorar
    }
    setHasSession(false);
    setIsOpen(false);
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav
      className={`glass-nav fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'glass-nav-scrolled' : 'bg-transparent'
      }`}
    >
      <div className="w-full px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group" aria-label="PLATAFORMA3 — Inicio">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-drones to-cyan-600 flex items-center justify-center text-black font-bold text-xl group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(34,211,238,0.5)]">
              P3
            </div>
            <span className="font-bold text-xl text-text-primary tracking-tighter">PLATAFORMA3</span>
          </Link>

          <div className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                    active
                      ? 'bg-white/10 text-[var(--accent)] border border-white/20 shadow-[0_0_15px_var(--accent-glow)]'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            {hasSession ? (
              <>
                <Link
                  href="/cuenta"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>Mi cuenta</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Salir</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                >
                  Iniciar sesión
                </Link>
                <Link href="/registro" className="btn-accent rounded-xl whitespace-nowrap">
                  Registrarse
                </Link>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-3 text-text-secondary hover:text-text-primary"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden absolute top-full left-0 w-full border-t border-white/5 glass-nav-mobile backdrop-blur-md p-6"
          >
            <div className="space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                      active
                        ? 'bg-white/10 text-[var(--accent)] border border-white/20'
                        : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <ThemeToggleMenuItem />
                {hasSession ? (
                  <>
                    <Link
                      href="/cuenta"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                    >
                      <User className="w-5 h-5" aria-hidden="true" />
                      <span>Mi cuenta</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                    >
                      <LogOut className="w-5 h-5" aria-hidden="true" />
                      <span>Salir</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      href="/registro"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center px-4 py-3 rounded-xl bg-gradient-to-br from-accent-drones to-cyan-600 text-black font-bold hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all duration-300"
                    >
                      Registrarse
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
