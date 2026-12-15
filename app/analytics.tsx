'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Pageviews de navegación interna (SPA) para Plausible.
 * Plausible ya cuenta la primera carga; aquí sólo registramos los cambios de ruta.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const timer = setTimeout(() => {
      const plausible = (window as any).plausible;
      if (typeof plausible === 'function') {
        try {
          plausible('pageview');
        } catch {
          // La analítica nunca debe romper la página.
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
