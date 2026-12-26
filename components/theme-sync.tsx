'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import { createClient } from '@/lib/supabase/client';
import { isP3Theme, THEME_STORAGE_KEY } from '@/components/theme-provider';

/**
 * Sincroniza el tema inicial cuando el usuario no tiene preferencia local:
 *   1. Si hay sesión y profiles.theme_preference es válido, se usa.
 *   2. Si no, se usa site_settings.default_theme (tema por defecto del sitio).
 * Si el usuario ya eligió un tema manualmente (localStorage), no se toca.
 */
export function ThemeSync() {
  const { setTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;

    function hasLocalPreference(): boolean {
      try {
        return Boolean(window.localStorage.getItem(THEME_STORAGE_KEY));
      } catch {
        return false;
      }
    }

    function applyWithoutPersisting(theme: 'dark' | 'navy') {
      setTheme(theme);
      // El tema del perfil / del sitio es el respaldo mientras el usuario
      // no elija uno manualmente con el botón de tema.
      try {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } catch {
        // ignorar
      }
      document.documentElement.setAttribute('data-theme', theme);
    }

    async function resolveTheme() {
      if (hasLocalPreference()) return;

      try {
        const supabase = createClient();

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('theme_preference')
            .eq('id', session.user.id)
            .maybeSingle();

          if (!cancelled && isP3Theme(profile?.theme_preference)) {
            applyWithoutPersisting(profile.theme_preference);
            return;
          }
        }

        // Sin sesión (o sin preferencia en el perfil): tema por defecto del sitio.
        const { data: settings, error } = await supabase
          .from('site_settings')
          .select('default_theme')
          .eq('id', 1)
          .maybeSingle();

        if (!error && !cancelled && isP3Theme(settings?.default_theme)) {
          applyWithoutPersisting(settings.default_theme);
        }
      } catch {
        // Si Supabase no está configurado o la tabla no existe, se queda el tema por defecto.
      }
    }

    resolveTheme();

    // Al iniciar sesión más tarde (sin recargar), aplicar la preferencia del perfil.
    let unsubscribe: (() => void) | undefined;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event !== 'SIGNED_IN' || !session?.user) return;
        if (hasLocalPreference()) return;
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('theme_preference')
            .eq('id', session.user.id)
            .maybeSingle();
          if (!cancelled && isP3Theme(profile?.theme_preference)) {
            applyWithoutPersisting(profile.theme_preference);
          }
        } catch {
          // ignorar
        }
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      // ignorar
    }

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [setTheme]);

  return null;
}
