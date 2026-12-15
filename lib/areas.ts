import type { LucideIcon } from 'lucide-react';
import { Plane, Brain, Bot, Users, Sparkles } from 'lucide-react';

/**
 * Registro central de áreas / secciones de PLATAFORMA3.
 *
 * ─────────────────────────────────────────────────────────────
 *  CÓMO AÑADIR UNA SECCIÓN NUEVA
 * ─────────────────────────────────────────────────────────────
 *  1) Opción A (sin tocar código): créala desde el CRM en
 *     /admin/areas. Aparecerá automáticamente como pestaña.
 *  2) Opción B (con contenido propio): añade un objeto a
 *     DEFAULT_AREAS con su `slug`, `group` y `programs`.
 *
 *  El `slug` debe coincidir con el de la tabla `areas` de Supabase.
 */

export type AreaGroup = 'actividad' | 'cultura';
export type AreaStatus = 'active' | 'soon';

export interface AreaProgram {
  title: string;
  description: string;
  status?: 'open' | 'soon';
}

export interface AreaDefinition {
  slug: string;
  name: string;
  group: AreaGroup;
  status: AreaStatus;
  color: string;
  icon: LucideIcon;
  tagline: string;
  description: string;
  programs: AreaProgram[];
}

export const DEFAULT_AREAS: AreaDefinition[] = [
  {
    slug: 'drones',
    name: 'Drones',
    group: 'actividad',
    status: 'active',
    color: '#22d3ee',
    icon: Plane,
    tagline: 'Carreras de espectáculo, circuitos y vuelo responsable',
    description:
      'Diseñamos circuitos iluminados, organizamos carreras de exhibición y enseñamos el manejo de drones desde cero. Tecnología que se vive en primera persona.',
    programs: [
      {
        title: 'Escuela de pilotos',
        description: 'Formación progresiva en seguridad, normativa y pilotaje real.',
        status: 'open',
      },
      {
        title: 'Circuito de carreras',
        description: 'Entrenamiento y competición en circuitos con iluminación LED.',
        status: 'open',
      },
      {
        title: 'Drones educativos',
        description: 'Talleres para centros escolares con enfoque STEM.',
        status: 'soon',
      },
    ],
  },
  {
    slug: 'ajedrez',
    name: 'Ajedrez',
    group: 'actividad',
    status: 'active',
    color: '#f59e0b',
    icon: Brain,
    tagline: 'Deporte cognitivo y neurociencia aplicada',
    description:
      'El ajedrez como herramienta de desarrollo mental: torneos, escuelas y programas que conectan el juego con la neurociencia y la educación.',
    programs: [
      {
        title: 'Escuela de ajedrez',
        description: 'Iniciación y perfeccionamiento para todas las edades.',
        status: 'open',
      },
      {
        title: 'Torneos y ligas',
        description: 'Competición federada y encuentros entre comunidades.',
        status: 'open',
      },
      {
        title: 'Ajedrez y neurociencia',
        description: 'Investigación aplicada sobre atención, memoria y toma de decisiones.',
        status: 'soon',
      },
    ],
  },
  {
    slug: 'robotica',
    name: 'Robótica',
    group: 'actividad',
    status: 'active',
    color: '#22c55e',
    icon: Bot,
    tagline: 'Tecnología aplicada a la vida cotidiana',
    description:
      'Construimos y programamos robots que resuelven problemas reales: automatización del hogar, asistencia y prototipos para la comunidad.',
    programs: [
      {
        title: 'Talleres de robótica',
        description: 'Del primer circuito a un robot funcional, paso a paso.',
        status: 'open',
      },
      {
        title: 'Robótica asistiva',
        description: 'Prototipos de apoyo para personas con movilidad reducida.',
        status: 'soon',
      },
      {
        title: 'Competiciones',
        description: 'Retos por equipos con objetivos de impacto social.',
        status: 'soon',
      },
    ],
  },
  {
    slug: 'cultura',
    name: 'Cultura',
    group: 'cultura',
    status: 'active',
    color: '#e879f9',
    icon: Users,
    tagline: 'Redes de conexión cultural y conciencia global',
    description:
      'Arte, encuentros y ciudadanía. Tejemos redes entre comunidades para construir una conciencia global compartida.',
    programs: [
      {
        title: 'Encuentros culturales',
        description: 'Espacios de intercambio entre colectivos y territorios.',
        status: 'open',
      },
      {
        title: 'Arte comunitario',
        description: 'Proyectos creativos construidos con y para el barrio.',
        status: 'open',
      },
      {
        title: 'Ciudadanía global',
        description: 'Programas de participación cívica y derechos humanos.',
        status: 'soon',
      },
    ],
  },
];

/** Área que se muestra cuando alguien crea una disciplina nueva desde el CRM. */
export function createDynamicArea(input: {
  slug: string;
  name: string;
  description?: string | null;
  color?: string | null;
}): AreaDefinition {
  return {
    slug: input.slug,
    name: input.name,
    group: 'actividad',
    status: 'active',
    color: input.color || '#22d3ee',
    icon: Sparkles,
    tagline: 'Nueva disciplina PLATAFORMA3',
    description: input.description || '',
    programs: [],
  };
}

/**
 * Fusiona las áreas de Supabase con las definidas en código.
 * - Si el slug existe en ambos, la BD puede sobrescribir nombre, color y descripción.
 * - Si el slug sólo existe en la BD, se añade como pestaña nueva.
 */
export function buildAreas(
  dbAreas: Array<{
    slug: string;
    name: string;
    description?: string | null;
    color_accent?: string | null;
  }> = []
): AreaDefinition[] {
  const bySlug = new Map(dbAreas.map((a) => [a.slug, a]));

  const merged = DEFAULT_AREAS.map((def) => {
    const db = bySlug.get(def.slug);
    if (!db) return def;
    return {
      ...def,
      name: db.name?.trim() || def.name,
      description: db.description?.trim() || def.description,
      color: db.color_accent || def.color,
    };
  });

  const known = new Set(DEFAULT_AREAS.map((d) => d.slug));
  for (const db of dbAreas) {
    if (known.has(db.slug)) continue;
    merged.push(createDynamicArea(db));
  }

  return merged;
}

export function getActivityAreas(areas: AreaDefinition[]): AreaDefinition[] {
  return areas.filter((a) => a.group === 'actividad');
}

export function getCultureArea(areas: AreaDefinition[]): AreaDefinition {
  return areas.find((a) => a.group === 'cultura') ?? DEFAULT_AREAS[3];
}

export function findArea(areas: AreaDefinition[], slug: string): AreaDefinition | undefined {
  return areas.find((a) => a.slug === slug);
}
