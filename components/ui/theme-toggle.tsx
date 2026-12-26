'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Crown, Moon } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isP3Theme, THEME_STORAGE_KEY, type P3Theme } from '@/components/theme-provider';

/**
 * Botón para alternar entre el tema oscuro y el tema azul marino + dorado.
 * - Guarda la elección en localStorage (next-themes, clave p3.theme).
 * - Si hay sesión, guarda también profiles.theme_preference.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const current: P3Theme =
    isP3Theme(theme) ? theme : isP3Theme(resolvedTheme) ? resolvedTheme : 'dark';
  const next: P3Theme = current === 'dark' ? 'navy' : 'dark';
  const label = current === 'dark' ? 'Cambiar a tema azul marino' : 'Cambiar a tema oscuro';

  async function handleToggle() {
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignorar
    }
    setAnnouncement(next === 'navy' ? 'Tema azul marino activado' : 'Tema oscuro activado');

    // Persistir en el perfil si hay sesión (fallo silencioso si no hay Supabase).
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').update({ theme_preference: next }).eq('id', user.id);
      }
    } catch {
      // ignorar
    }
  }

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 ${className}`}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={label}
        title={label}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-white/25 hover:bg-white/10 ${className}`}
      >
        {current === 'navy' ? (
          <Crown className="h-5 w-5" style={{ color: '#FFD700' }} aria-hidden="true" />
        ) : (
          <Moon className="h-5 w-5 text-accent-drones" aria-hidden="true" />
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}

/** Variante con texto para el menú móvil. */
export function ThemeToggleMenuItem() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const current: P3Theme =
    isP3Theme(theme) ? theme : isP3Theme(resolvedTheme) ? resolvedTheme : 'dark';
  const next: P3Theme = current === 'dark' ? 'navy' : 'dark';

  async function handleToggle() {
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').update({ theme_preference: next }).eq('id', user.id);
      }
    } catch {
      // ignorar
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-300"
    >
      {current === 'navy' ? (
        <Crown className="h-5 w-5" style={{ color: '#FFD700' }} aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5 text-accent-drones" aria-hidden="true" />
      )}
      <span>{current === 'dark' ? 'Tema: oscuro' : 'Tema: azul marino'}</span>
    </button>
  );
}
