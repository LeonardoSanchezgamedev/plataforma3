'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Monitor, Brain, Bot, Users, Sparkles, Mail, LogOut, BookOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/', label: 'Inicio', icon: Monitor },
  { href: '/areas', label: 'Áreas', icon: Brain },
  { href: '/plataforma3', label: 'PLATAFORMA3', icon: Sparkles },
  { href: '/biblioteca', label: 'Biblioteca', icon: BookOpen },
  { href: '/impacto', label: 'Impacto', icon: Users },
  { href: '/contacto', label: 'Contacto', icon: Mail },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
    });

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setSession(null);
  };

  return (
    <nav className={`glass-nav fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-[#0a0a0a]/80' : 'bg-transparent'
    }`}>
      <div className="w-full px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-drones to-cyan-600 flex items-center justify-center text-black font-bold text-xl group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(34,211,238,0.5)]">
              P3
            </div>
            <span className="font-bold text-xl text-text-primary tracking-tighter">PLATAFORMA3</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                    pathname === item.href
                      ? 'bg-white/10 text-accent-drones border border-white/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
                <span>Salir</span>
              </button>
            ) : (
              <>
                <Link href="/login" className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300">
                  Iniciar sesión
                </Link>
                <Link href="/cuenta" className="btn-accent rounded-xl whitespace-nowrap">
                  Registrarse
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-3 text-text-secondary hover:text-text-primary"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Abrir menú"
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
            className="md:hidden absolute top-full left-0 w-full border-t border-white/5 bg-[#0a0a0a]/95 backdrop-blur-md p-6"
          >
            <div className="space-y-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                      pathname === item.href
                        ? 'bg-white/10 text-accent-drones border border-white/20'
                        : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-white/5 space-y-3">
                {session ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Salir</span>
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      href="/cuenta"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-br from-accent-drones to-cyan-600 text-black font-bold hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all duration-300"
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
