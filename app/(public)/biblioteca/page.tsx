'use client';

import { motion } from 'framer-motion';
import { Search, Filter, BookOpen } from 'lucide-react';

const contentItems = [
  {
    title: 'Introducción a drones de espectáculos',
    area: 'Drones',
    areaKey: 'drones',
    tags: ['drones', 'espectáculo', 'tecnología'],
    excerpt:
      'Guía básica para entender cómo funcionan los drones de carreras y circuitos iluminados.',
  },
  {
    title: 'Ajedrez y neurociencia: el cerebro en movimiento',
    area: 'Ajedrez',
    areaKey: 'chess',
    tags: ['ajedrez', 'neurociencia', 'educación'],
    excerpt:
      'Estudio sobre los beneficios cognitivos del ajedrez en programas educativos.',
  },
  {
    title: 'Robótica aplicada al hogar',
    area: 'Robótica',
    areaKey: 'robotics',
    tags: ['robótica', 'automatización', 'hogar'],
    excerpt:
      'Proyectos prácticos de robótica para resolver problemas cotidianos en el hogar.',
  },
  {
    title: 'Redes culturales y conciencia global',
    area: 'Cultura',
    areaKey: 'culture',
    tags: ['cultura', 'ciudadanía', 'redes'],
    excerpt:
      'Cómo las redes de conexión cultural pueden generar conciencia global y cambio social.',
  },
];

const AREA_COLORS: Record<string, string> = {
  drones: '#22d3ee',
  chess: '#f59e0b',
  robotics: '#22c55e',
  culture: '#e879f9',
};

export default function BibliotecaPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 mb-16">
            <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-6 h-6 text-accent-drones" />
                  <h2 className="text-4xl font-bold text-text-primary tracking-tighter">Biblioteca</h2>
                </div>
                <p className="text-text-secondary font-light">
                  Recursos y artículos organizados por área de actividad
                </p>
              </div>
              <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <Search className="w-5 h-5 text-text-muted" />
                <input
                  type="text"
                  placeholder="Buscar artículos..."
                  className="bg-transparent border-none text-text-primary outline-none w-full font-light"
                />
              </div>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              <button className="whitespace-nowrap px-6 py-2.5 rounded-full border border-white/10 text-text-primary font-bold hover:bg-white/5 hover:text-text-primary transition-all duration-300">
                Todos
              </button>
              {['Drones', 'Ajedrez', 'Robótica', 'Cultura'].map((area) => (
                <button
                  key={area}
                  className="whitespace-nowrap px-6 py-2.5 rounded-full border border-white/10 text-text-secondary font-bold hover:text-text-primary hover:bg-white/5 transition-all duration-300"
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {contentItems.map((item) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
                className="area-card group cursor-pointer border-white/10 hover:border-white/20"
              >
                <div className="flex items-center gap-2 mb-6">
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-bold text-white`}
                    style={{
                      backgroundColor: AREA_COLORS[item.areaKey],
                    }}
                  >
                    {item.area}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-4 tracking-tight">
                  {item.title}
                </h3>
                <p className="text-text-secondary text-sm font-light leading-relaxed mb-8">
                  {item.excerpt}
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 rounded-full text-[10px] font-bold text-text-muted border border-white/5 bg-white/5"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
