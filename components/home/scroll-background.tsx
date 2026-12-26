'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import type { HomepageBackgroundRow } from '@/lib/data';

const CYCLES = 3;
const TRANSITION_START = 0.6;
const IMAGE_FILTER = 'saturate(0.8) brightness(0.9)';
const GLOBAL_OPACITY = 0.25;

function StaticLayer({ item }: { item: HomepageBackgroundRow }) {
  return (
    <div className="absolute inset-0">
      <Image
        src={item.image_url}
        alt={item.alt_text ?? ''}
        fill
        priority
        sizes="100vw"
        quality={75}
        className="object-cover object-center"
        style={{ filter: IMAGE_FILTER }}
      />
    </div>
  );
}

function ScrollLayer({
  item,
  index,
  total,
  phase,
}: {
  item: HomepageBackgroundRow;
  index: number;
  total: number;
  phase: MotionValue<number>;
}) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const opacity = useTransform(phase, (p) => {
    if (total === 1) return 1;
    const floor = Math.floor(p);
    const frac = p - floor;
    const active = ((floor % total) + total) % total;
    const next = (active + 1) % total;

    if (index === active) {
      return frac < TRANSITION_START
        ? 1
        : Math.max(0, 1 - (frac - TRANSITION_START) / (1 - TRANSITION_START));
    }
    if (index === next) {
      return frac < TRANSITION_START
        ? 0
        : Math.min(1, (frac - TRANSITION_START) / (1 - TRANSITION_START));
    }
    return 0;
  });

  const scale = useTransform(phase, (p) => {
    const floor = Math.floor(p);
    const frac = p - floor;
    if (total === 1) return 1 + 0.25 * frac;
    const active = ((floor % total) + total) % total;
    return index === active ? 1 + 0.25 * frac : 1;
  });

  // La segunda imagen se precarga después de la hidratación para no competir con el LCP.
  if (index === 1 && !hydrated) return null;

  return (
    <motion.div className="absolute inset-0 will-change-transform" style={{ opacity, scale }}>
      <Image
        src={item.image_url}
        alt={item.alt_text ?? ''}
        fill
        priority={index === 0}
        loading={index === 0 ? undefined : 'eager'}
        sizes="100vw"
        quality={75}
        className="object-cover object-center"
        style={{ filter: IMAGE_FILTER }}
      />
    </motion.div>
  );
}

function ScrollLayers({ items }: { items: HomepageBackgroundRow[] }) {
  const { scrollYProgress } = useScroll();
  const total = items.length;

  // phase = (scrollYProgress * cycles * total) % total
  const phase = useTransform(scrollYProgress, (value) => {
    const p = value * CYCLES * total;
    return ((p % total) + total) % total;
  });

  return (
    <>
      {items.map((item, index) => (
        <ScrollLayer
          key={item.id ?? `${item.image_url}-${index}`}
          item={item}
          index={index}
          total={total}
          phase={phase}
        />
      ))}
    </>
  );
}

/**
 * Fondo animado de la home controlado por scroll.
 * - Hasta 3 fondos activos (orden display_order).
 * - Crossfade entre imágenes + zoom 1 → 1.25 sin re-renders de React.
 * - Con prefers-reduced-motion muestra la primera imagen fija.
 * - Funciona igual en tema oscuro y azul marino (usa variables CSS de tema).
 */
export function ScrollBackground({
  backgrounds,
}: {
  backgrounds: HomepageBackgroundRow[];
}) {
  const shouldReduceMotion = useReducedMotion();
  const items = (backgrounds ?? [])
    .filter((item) => Boolean(item?.image_url))
    .slice(0, 3);

  if (items.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg)]"
    >
      <div className="absolute inset-0" style={{ opacity: GLOBAL_OPACITY }}>
        {shouldReduceMotion ? <StaticLayer item={items[0]} /> : <ScrollLayers items={items} />}
      </div>
    </div>
  );
}
