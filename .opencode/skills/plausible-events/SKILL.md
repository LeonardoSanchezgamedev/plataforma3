---
name: plausible-events
description: Usa este skill cuando integrés analítica Plausible en PLATAFORMA3. Instala @plausible-analytics/tracker, inicializa en el layout raíz y configura eventos personalizados: "Registro de usuario", "Inscripción a evento", "Descarga de Pitch Deck".
---

# Skill: Plausible Events

## Instalación

npm install @plausible-analytics/tracker

## Inicialización en Layout Raíz

Crea app/analytics.tsx (Client Component):

'use client';

import { PlausibleProvider } from '@plausible-analytics/tracker';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    window.plausible?.trackPageview();
  }, [pathname, searchParams]);

  return (
    <PlausibleProvider
      domain="plataforma3.org"
      trackLocalhost={process.env.NODE_ENV === 'development'}
    >
      {children}
    </PlausibleProvider>
  );
}

Incluye en app/layout.tsx:

import { Analytics } from './analytics';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Analytics />
        {children}
        <script
          defer
          data-domain="plataforma3.org"
          src="https://plausible.io/js/script.js"
        />
      </body>
    </html>
  );
}

## Eventos Personalizados

Crea lib/plausible.ts:

export function usePlausibleEvents() {
  const plausible = usePlausible();

  return {
    trackUserRegistration: (userId?: string) =>
      plausible('Registro de usuario', { props: { user_id: userId } }),

    trackEventRegistration: (eventId: string, eventTitle: string) =>
      plausible('Inscripción a evento', {
        props: { event_id: eventId, event_title: eventTitle },
      }),

    trackPitchDeckDownload: () =>
      plausible('Descarga de Pitch Deck'),
  };
}

## Reglas de Uso

1. Inicializa Plausible en el layout raíz para capturar todas las vistas de página.
2. Usa eventos personalizados con nombres exactos en español: "Registro de usuario", "Inscripción a evento", "Descarga de Pitch Deck".
3. Incluye props relevantes (user_id, event_id, event_title) para segmentación.
4. trackLocalhost solo en desarrollo.
5. Respeta RGPD: Plausible es cookieless y anónima por defecto.
