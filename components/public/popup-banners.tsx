'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { PopupBannerRow } from '@/lib/data';

const APPEAR_DELAY_MS = 1500;
const STORAGE_PREFIX = 'p3.popup.';

type PopupPosition = PopupBannerRow['position'];

const BOTTOM_WIDTH = 'w-[min(90vw,320px)] md:w-[min(90vw,380px)]';
const CENTER_WIDTH = 'w-[min(92vw,420px)] md:w-[min(80vw,480px)]';

function storageKey(id: string): string {
  return `${STORAGE_PREFIX}${id}`;
}

function isDismissed(id: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(id)) === '1';
  } catch {
    return false;
  }
}

function markDismissed(id: string) {
  try {
    window.localStorage.setItem(storageKey(id), '1');
  } catch {
    // El popup se cierra igualmente en esta sesión.
  }
}

function isWithinSchedule(popup: PopupBannerRow, now: number): boolean {
  const starts = popup.starts_at ? Date.parse(popup.starts_at) : null;
  const ends = popup.ends_at ? Date.parse(popup.ends_at) : null;
  if (starts !== null && !Number.isNaN(starts) && starts > now) return false;
  if (ends !== null && !Number.isNaN(ends) && ends < now) return false;
  return true;
}

function aspectClass(popup: PopupBannerRow): string {
  if (popup.aspect_ratio === 'square') return 'aspect-square';
  if (popup.aspect_ratio === 'video') return 'aspect-video';
  return 'aspect-[4/5]';
}

function isGifUrl(url: string): boolean {
  return /\.gif(\?|#|$)/i.test(url.trim());
}

function PopupMedia({ popup }: { popup: PopupBannerRow }) {
  const alt = popup.title?.trim() || 'Aviso de PLATAFORMA3';
  const ratio = aspectClass(popup);

  if (isGifUrl(popup.image_url)) {
    return (
      <div className={`relative w-full max-h-[70vh] overflow-hidden bg-black/30 ${ratio}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={popup.image_url}
          alt={alt}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full max-h-[70vh] overflow-hidden bg-black/30 ${ratio}`}>
      <Image
        src={popup.image_url}
        alt={alt}
        fill
        sizes="(max-width: 768px) 92vw, 480px"
        quality={80}
        className="object-cover"
      />
    </div>
  );
}

/**
 * Popups flotantes de la web pública.
 * - Muestra como máximo 2 popups activos (los más recientes) dentro de sus fechas.
 * - Aparecen a los 1,5 s (inmediato con prefers-reduced-motion).
 * - Cierre con X o Escape; se recuerda en localStorage (p3.popup.<id>) para no volver a mostrarlo.
 * - Trampa de foco mientras están abiertos y restauración del foco al cerrar.
 */
export function PopupBanners({ popups }: { popups: PopupBannerRow[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState<PopupBannerRow[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const candidates = useMemo(() => {
    const now = Date.now();
    return (popups ?? [])
      .filter(
        (popup) =>
          popup &&
          popup.active !== false &&
          Boolean(popup.image_url) &&
          isWithinSchedule(popup, now)
      )
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 2);
  }, [popups]);

  // Mostrar tras el retardo (o de inmediato con movimiento reducido).
  useEffect(() => {
    if (candidates.length === 0) return;

    let reduced = false;
    try {
      reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduced = Boolean(shouldReduceMotion);
    }

    const toShow = candidates.filter((popup) => !isDismissed(popup.id));
    if (toShow.length === 0) return;

    const timer = window.setTimeout(
      () => setVisible(toShow),
      reduced ? 0 : APPEAR_DELAY_MS
    );

    return () => window.clearTimeout(timer);
  }, [candidates, shouldReduceMotion]);

  const closeOne = useCallback((id: string) => {
    markDismissed(id);
    setVisible((prev) => prev.filter((popup) => popup.id !== id));
  }, []);

  const closeAll = useCallback(() => {
    setVisible((prev) => {
      prev.forEach((popup) => markDismissed(popup.id));
      return [];
    });
  }, []);

  // Foco: guardar el elemento previo, enfocar el primer botón de cierre y restaurarlo al cerrar.
  useEffect(() => {
    if (visible.length > 0) {
      if (!previousFocusRef.current) {
        previousFocusRef.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
      }
      const firstClose =
        containerRef.current?.querySelector<HTMLElement>('[data-popup-close]');
      firstClose?.focus({ preventScroll: true });
    } else if (previousFocusRef.current) {
      const previous = previousFocusRef.current;
      previousFocusRef.current = null;
      previous.focus?.({ preventScroll: true });
    }
  }, [visible.length]);

  // Escape cierra y Tab queda atrapado dentro de los popups abiertos.
  useEffect(() => {
    if (visible.length === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAll();
        return;
      }
      if (event.key !== 'Tab' || !containerRef.current) return;

      const focusables = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!containerRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [visible.length, closeAll]);

  if (visible.length === 0) return null;

  // Agrupar por posición para apilar en columna los que comparten esquina.
  const groups = new Map<PopupPosition, PopupBannerRow[]>();
  for (const popup of visible) {
    const list = groups.get(popup.position) ?? [];
    list.push(popup);
    groups.set(popup.position, list);
  }

  const positionClasses: Record<PopupPosition, string> = {
    'bottom-right':
      'fixed bottom-0 right-0 z-[60] flex flex-col-reverse items-end gap-3 p-4 md:p-6 pointer-events-none',
    'bottom-left':
      'fixed bottom-0 left-0 z-[60] flex flex-col-reverse items-start gap-3 p-4 md:p-6 pointer-events-none',
    'bottom-center':
      'fixed bottom-0 left-1/2 -translate-x-1/2 z-[60] flex flex-col-reverse items-center gap-3 p-4 md:p-6 pointer-events-none',
    center:
      'fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 p-4 pointer-events-none',
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Avisos y promociones"
      className="pointer-events-none"
    >
      {(Array.from(groups.entries()) as Array<[PopupPosition, PopupBannerRow[]]>).map(
        ([position, items]) => (
          <div key={position} className={positionClasses[position]}>
            <AnimatePresence initial={false}>
              {items.map((popup) => {
                const width = position === 'center' ? CENTER_WIDTH : BOTTOM_WIDTH;
                const title = popup.title?.trim() || 'Aviso';
                const hasLink = Boolean(popup.link_url);

                return (
                  <motion.div
                    key={popup.id}
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 16, scale: 0.97 }
                    }
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.35, ease: 'easeOut' }
                    }
                    className={`pointer-events-auto relative overflow-hidden rounded-3xl border border-white/15 bg-[var(--surface)] shadow-2xl ${width}`}
                  >
                    {hasLink ? (
                      <a
                        href={popup.link_url ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${title} (se abre en una pestaña nueva)`}
                        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <PopupMedia popup={popup} />
                      </a>
                    ) : (
                      <PopupMedia popup={popup} />
                    )}

                    <button
                      type="button"
                      data-popup-close
                      onClick={() => closeOne(popup.id)}
                      aria-label="Cerrar"
                      className="absolute right-3 top-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white shadow-lg transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )
      )}
    </div>
  );
}
