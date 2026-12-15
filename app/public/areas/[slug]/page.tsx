'use client';

import { useRouter, usePathname } from 'next/navigation';
import { notFound } from 'next/navigation';
import { motion } from 'framer-motion';
import { areaAccentColors } from '@/lib/brand.config';

const AREA_DATA: Record<string, { name: string; description: string; color: string; icon: string }> = {
  drones: {
    name: 'Drones',
    description:
      'Carreras de espectáculo con drones iluminados, circuitos técnicos y clases de manejo para principiantes y avanzados.',
    color: '#22d3ee',
    icon: '🚁',
  },
  chess: {
    name: 'Ajedrez',
    description:
      'Deporte cognitivo basado en la neurociencia. Programas educativos, torneos y entrenamiento mental.',
    color: '#f59e0b',
    icon: '♟️',
  },
  robotics: {
    name: 'Robótica',
    description:
      'Proyectos de robótica aplicada a problemas de la vida cotidiana, desde automatización doméstica hasta asistencia.',
    color: '#22c55e',
    icon: '🤖',
  },
  culture: {
    name: 'Cultura',
    description:
      'Redes de conexión cultural, conciencia global y proyectos artísticos que unen comunidades.',
    color: '#e879f9',
    icon: '🎭',
  },
};

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = AREA_DATA[slug];

  if (!area) {
    notFound();
  }

  const router = useRouter();
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-background relative">
      <section className="relative overflow-hidden py-24 px-6">
        <div
          className="absolute inset-0 z-0"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${area.color}15 0%, #0a0a0a 70%)`,
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto">
          <span
            className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-wider text-text-primary mb-6`}
            style={{
              backgroundColor: area.color + '20',
              color: area.color,
              border: `1px solid ${area.color}40`,
              backdropFilter: 'blur(8px)',
            }}
          >
            {area.name.toUpperCase()}
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-7xl font-bold text-text-primary mb-8 leading-[1.05] tracking-tighter"
          >
            {area.name}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xl text-text-secondary max-w-lg leading-relaxed font-light mb-10"
          >
            {area.description}
          </motion.p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-10">
            <h3 className="font-bold text-text-primary mb-8">Programas disponibles</h3>
            <div className="space-y-5">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center justify-between p-6 rounded-2xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl bg-accent-drones/20 text-accent-drones flex items-center justify-center"
                    >
                      <span className="text-lg">{i}</span>
                    </div>
                    <span className="text-text-secondary font-medium">Programa {i}</span>
                  </div>
                  <span className="text-xs font-bold text-accent-drones px-3 py-1.5 rounded-md bg-accent-drones/10 border border-accent-drones/20">
                    Próximamente
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
