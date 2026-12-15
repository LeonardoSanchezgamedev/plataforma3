'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { areaAccentColors, areaAccentShadows } from '@/lib/brand.config';

const areas = [
  {
    key: 'drones' as const,
    name: 'Drones',
    description:
      'Carreras de espectáculo, circuitos iluminados y clases de manejo de drones para todas las edades.',
    icon: '🚁',
  },
  {
    key: 'chess' as const,
    name: 'Ajedrez',
    description:
      'Deporte cognitivo basado en la neurociencia, con programas educativos y torneos.',
    icon: '♟️',
  },
  {
    key: 'robotics' as const,
    name: 'Robótica',
    description: 'Aplicación de la robótica a la resolución de problemas de la vida cotidiana.',
    icon: '🤖',
  },
  {
    key: 'culture' as const,
    name: 'Cultura',
    description: 'Redes de conexión cultural y conciencia global a través del arte y la ciudadanía.',
    icon: '🎭',
  },
];

export default function AreasPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-6xl font-bold text-text-primary mb-6 tracking-tighter"
            >
              Áreas de actividad
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-text-secondary max-w-2xl mx-auto font-light leading-relaxed"
            >
              Explora nuestras cuatro áreas de desarrollo y elige en cuál quieres participar.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {areas.map((area) => {
              const accent = areaAccentColors[area.key];
              return (
                <motion.div
                  key={area.key}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: areas.indexOf(area) * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="area-card group cursor-pointer"
                  style={{ borderColor: accent + '30' }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-7 group-hover:scale-110 transition-transform duration-300"
                    style={{
                      backgroundColor: accent + '15',
                      color: accent,
                      boxShadow: `0 0 30px ${accent}25`,
                    }}
                  >
                    <span className="text-3xl">{area.icon}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-text-primary mb-3 tracking-tight">
                    {area.name}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed mb-7 font-light">
                    {area.description}
                  </p>
                  <Link
                    href={`/areas/${area.key}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-text-primary hover:text-white transition-colors"
                  >
                    Conocer más →
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
