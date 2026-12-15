'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Activity, Palette, Plane, Brain, Bot } from 'lucide-react';

const sections = [
  {
    href: '/actividad',
    name: 'Actividad',
    color: '#22d3ee',
    icon: Activity,
    description:
      'Drones, ajedrez y robótica en una sola sección. Escuelas, circuitos, torneos y talleres para todas las edades.',
    chips: ['Drones', 'Ajedrez', 'Robótica'],
  },
  {
    href: '/cultura',
    name: 'Cultura',
    color: '#e879f9',
    icon: Palette,
    description:
      'Redes de conexión cultural, arte comunitario y ciudadanía global para construir una conciencia compartida.',
    chips: ['Encuentros', 'Arte comunitario', 'Ciudadanía'],
  },
];

const disciplines = [
  { href: '/actividad/drones', name: 'Drones', icon: Plane, color: '#22d3ee' },
  { href: '/actividad/ajedrez', name: 'Ajedrez', icon: Brain, color: '#f59e0b' },
  { href: '/actividad/robotica', name: 'Robótica', icon: Bot, color: '#22c55e' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-[85vh] px-6 pt-20 pb-12 text-center overflow-hidden">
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

        {/* Opcional: reemplaza el src por tu GIF o vídeo real */}
        {/* <video className="gif-hero" autoPlay loop muted playsInline src="/hero-bg.mp4" /> */}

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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-drones to-accent-culture">
              formar uniones de pensamiento
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="text-xl md:text-2xl text-text-secondary max-w-3xl mx-auto mb-12 leading-relaxed font-light"
          >
            PLATAFORMA3 integra conocimiento para el desarrollo global a través de la actividad
            —drones, ajedrez y robótica— y la cultura.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="flex flex-col sm:flex-row gap-5 justify-center"
          >
            <Link
              href="/actividad"
              className="btn-accent rounded-xl text-center flex items-center justify-center gap-2 group"
            >
              Ver actividad <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <Link
              href="/plataforma3"
              className="px-8 py-4 rounded-xl border border-white/20 bg-white/5 text-text-primary font-bold hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all duration-300 flex items-center justify-center gap-2"
            >
              Nuestra misión <Play size={20} aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Secciones */}
      <section className="py-24 px-6 relative" aria-labelledby="secciones-titulo">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              id="secciones-titulo"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-text-primary mb-6 tracking-tighter"
            >
              Nuestras secciones
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-lg text-text-secondary max-w-2xl mx-auto font-light"
            >
              Dos grandes líneas de trabajo, una misma misión: conectar conocimiento.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <motion.div
                  key={section.href}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -10 }}
                  className="area-card group flex flex-col"
                  style={{ borderColor: `${section.color}30` }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-7 group-hover:scale-110 transition-transform duration-300"
                    style={{
                      backgroundColor: `${section.color}15`,
                      color: section.color,
                      boxShadow: `0 0 25px ${section.color}25`,
                    }}
                  >
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-3xl font-bold text-text-primary mb-4 tracking-tight">
                    {section.name}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed mb-7 font-light flex-1">
                    {section.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {section.chips.map((chip) => (
                      <span
                        key={chip}
                        className="px-3 py-1.5 rounded-full text-xs font-bold border border-white/10 bg-white/5 text-text-secondary"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={section.href}
                    className="inline-flex items-center gap-2 text-sm font-bold text-text-primary hover:text-white transition-colors"
                  >
                    Explorar {section.name} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Disciplinas */}
      <section className="pb-24 px-6" aria-labelledby="disciplinas-titulo">
        <div className="max-w-5xl mx-auto glass-panel rounded-3xl p-10 md:p-12">
          <h2
            id="disciplinas-titulo"
            className="text-2xl md:text-3xl font-bold text-text-primary mb-8 tracking-tight"
          >
            Disciplinas de Actividad
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {disciplines.map((discipline) => {
              const Icon = discipline.icon;
              return (
                <Link
                  key={discipline.href}
                  href={discipline.href}
                  className="flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300"
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${discipline.color}20`, color: discipline.color }}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-bold text-text-primary">{discipline.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 px-6 text-center">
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
          <Link href="/contacto" className="btn-accent rounded-xl inline-block">
            Contáctanos hoy
          </Link>
        </div>
      </section>
    </main>
  );
}
