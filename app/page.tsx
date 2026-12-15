'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Monitor, Brain, Bot, Users } from 'lucide-react';
import { areaAccentColors, areaAccentShadows } from '@/lib/brand.config';

const areas = [
  {
    key: 'drones' as const,
    name: 'Drones',
    description: 'Carreras de espectáculo, circuitos iluminados y clases de manejo.',
    icon: Monitor,
  },
  {
    key: 'chess' as const,
    name: 'Ajedrez',
    description: 'Deporte cognitivo basado en neurociencia y programas educativos.',
    icon: Brain,
  },
  {
    key: 'robotics' as const,
    name: 'Robótica',
    description: 'Tecnología aplicada a la resolución de problemas cotidianos.',
    icon: Bot,
  },
  {
    key: 'culture' as const,
    name: 'Cultura',
    description: 'Redes de conexión cultural y conciencia global.',
    icon: Users,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center min-h-[85vh] px-6 pt-20 pb-12 text-center overflow-hidden">
        {/* Decorative background grid */}
        <div className="absolute inset-0 z-0 opacity-10">
          <svg
            className="w-full h-full"
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            stroke="rgba(34, 211, 238, 0.15)"
            strokeWidth="1"
          >
            <path d="M0 0 L100 100 M100 0 L0 100" />
            <rect x="10" y="10" width="80" height="80" />
            <rect x="20" y="20" width="60" height="60" />
            <rect x="30" y="30" width="40" height="40" />
          </svg>
        </div>

        {/* Optional GIF placeholder - replace src with actual GIF path */}
        {/* <video className="gif-hero" autoPlay loop muted playsInline src="/hero-bg.mp4" /> */}
        {/* <img className="gif-hero" src="/hero-bg.gif" alt="" /> */}

        <div className="relative z-10 hero-content">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="inline-block px-6 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm animate-pulse-glow"
          >
            <span className="text-accent-drones font-bold text-sm tracking-widest uppercase">
              ONG de Desarrollo Global
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="text-hero text-text-primary mb-8 leading-[0.9]"
          >
            Conocimiento para{' '}
            <span className="relative inline-block">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-drones to-accent-culture">
                formar uniones de pensamiento
              </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="text-xl md:text-2xl text-text-secondary max-w-3xl mx-auto mb-12 leading-relaxed font-light"
          >
            PLATAFORMA3 integra conocimiento para el desarrollo global a través de
            drones, ajedrez, robótica, cultura y ciudadanía.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="flex flex-col sm:flex-row gap-5 justify-center"
          >
            <Link
              href="/plataforma3"
              className="btn-accent rounded-xl text-center flex items-center justify-center gap-2 group"
            >
              Conoce nuestra misión <ArrowRight size={20} />
            </Link>
            <Link
              href="/areas"
              className="px-8 py-4 rounded-xl border border-white/20 bg-white/5 text-text-primary font-bold hover:text-text-primary hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all duration-300 flex items-center justify-center gap-2 group"
            >
              Explorar áreas <Play size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Áreas destacadas */}
      <section className="py-24 px-6 relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="rgba(34, 211, 238, 0.05)" strokeWidth="1">
            <rect x="5" y="5" width="90" height="90" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-text-primary mb-6 tracking-tighter"
            >
              Áreas de actividad
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-lg text-text-secondary max-w-2xl mx-auto font-light"
            >
              Cuatro áreas interconectadas para impulsar el desarrollo global
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {areas.map((area) => {
              const accent = areaAccentColors[area.key];
              const Icon = area.icon;
              return (
                <motion.div
                  key={area.key}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -10 }}
                  className="area-card group cursor-pointer"
                  style={{ borderColor: accent + '30' }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-7 group-hover:scale-110 transition-transform duration-300"
                    style={{
                      backgroundColor: accent + '15',
                      color: accent,
                      boxShadow: `0 0 25px ${accent}25`,
                    }}
                  >
                    <Icon className="w-7 h-7" />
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
                    Conocer más <ArrowRight size={16} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-12">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-text-primary mb-6 tracking-tight"
          >
            Únete al desarrollo global
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-lg text-text-secondary mb-10 font-light max-w-lg mx-auto"
          >
            Participa en nuestros programas, eventos y comunidades de impacto global.
          </motion.p>
          <Link
            href="/contacto"
            className="btn-accent rounded-xl inline-block"
          >
            Contáctanos hoy
          </Link>
        </div>
      </section>
    </main>
  );
}
