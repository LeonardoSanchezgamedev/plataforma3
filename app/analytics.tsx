'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export function Analytics({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const trackPageview = () => {
      if (typeof window !== 'undefined' && (window as any).plausible) {
        const plausible = (window as any).plausible;
        if (typeof plausible === 'function') {
          plausible('pageview');
        } else if (plausible?.trackPageview) {
          plausible.trackPageview();
        }
      }
    };

    // Esperar a que el script de Plausible esté disponible
    const checkPlausible = setInterval(() => {
      if (typeof window !== 'undefined' && (window as any).plausible) {
        trackPageview();
        clearInterval(checkPlausible);
      }
    }, 200);

    // Timeout de seguridad tras 10 segundos
    setTimeout(() => clearInterval(checkPlausible), 10000);

    return () => clearInterval(checkPlausible);
  }, [pathname, searchParams]);

  return <>{children}</>;
}
