'use client';

export function usePlausibleEvents() {
  return {
    trackUserRegistration: (userId?: string) => {
      if (typeof window !== 'undefined' && (window as any).plausible) {
        (window as any).plausible('Registro de usuario', {
          props: { user_id: userId },
        });
      }
    },

    trackEventRegistration: (eventId: string, eventTitle: string) => {
      if (typeof window !== 'undefined' && (window as any).plausible) {
        (window as any).plausible('Inscripción a evento', {
          props: { event_id: eventId, event_title: eventTitle },
        });
      }
    },

    trackPitchDeckDownload: () => {
      if (typeof window !== 'undefined' && (window as any).plausible) {
        (window as any).plausible('Descarga de Pitch Deck');
      }
    },
  };
}
