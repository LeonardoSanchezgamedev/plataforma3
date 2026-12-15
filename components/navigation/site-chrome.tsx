'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from './navbar';
import { Footer } from './footer';

/**
 * Decide qué "chrome" mostrar según la ruta.
 * El CRM (/admin) tiene su propio layout con barra lateral y no debe
 * mostrar la navegación pública ni el footer.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const isCrm = pathname.startsWith('/admin');

  if (isCrm) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
