'use client';

import { motion } from 'framer-motion';

export default function SostenibilidadPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 mb-16">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-6xl font-bold text-text-primary mb-8 tracking-tighter"
            >
              Sostenibilidad
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xl text-text-secondary font-light leading-relaxed max-w-lg"
            >
              En PLATAFORMA3 creemos que el desarrollo cultural, deportivo, tecnológico, educacional
              y cívico debe ser sostenible en el tiempo. Por ello, integramos principios de
              sostenibilidad en cada una de nuestras áreas de actividad.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Ambiental',
                desc: 'Uso responsable de recursos en eventos y programas.',
                color: '#22c55e',
              },
              {
                title: 'Social',
                desc: 'Acceso equitativo a educación y tecnología para todas las comunidades.',
                color: '#22d3ee',
              },
              {
                title: 'Gobernanza',
                desc: 'Transparencia en la gestión de donaciones y recursos.',
                color: '#f59e0b',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-panel rounded-3xl p-10"
              >
                <h3 className="font-bold text-text-primary mb-4">{item.title}</h3>
                <p className="text-text-secondary text-sm font-light leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
