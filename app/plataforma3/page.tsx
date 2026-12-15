'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Sparkles, Globe, Target } from 'lucide-react';

export default function Plataforma3Page() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 mb-16">
            <div className="flex items-center gap-4 mb-8">
              <Target className="w-8 h-8 text-accent-drones" />
              <h2 className="text-3xl font-bold text-text-primary tracking-tight">Sobre PLATAFORMA3</h2>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary mb-8 leading-[1.1] text-balance">
              Integrando conocimiento para{' '}
              <span className="relative inline-block">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-drones to-accent-culture">
                  formar uniones de pensamiento
                </span>
              </span>
            </h1>
            <p className="text-xl text-text-secondary max-w-2xl font-light leading-relaxed mb-8">
              PLATAFORMA3 es una ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.
              Nuestro propósito es integrar conocimiento para formar uniones de pensamiento en temas de
              desarrollo global, creando redes de conexión que trasciendan fronteras.
            </p>
          </div>

          {/* Misión */}
          <section className="mb-16">
            <div className="glass-panel rounded-3xl p-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-10 h-10 rounded-xl bg-accent-drones/20 text-accent-drones flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-text-primary">Nuestra Misión</h3>
              </div>
              <p className="text-text-secondary font-light leading-relaxed mb-8">
                Integrar conocimientos de múltiples disciplinas para impulsar el desarrollo sostenible de
                comunidades, mediante programas educativos, tecnológicos y culturales que generen impacto
                medible y duradero.
              </p>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Uniones de pensamiento',
                    desc: 'Conectar mentes en torno al desarrollo global.',
                  },
                  {
                    title: 'Áreas interconectadas',
                    desc: 'Drones, ajedrez, robótica y cultura trabajando juntas.',
                  },
                  {
                    title: 'Impacto medible',
                    desc: 'Resultados tangibles en cada comunidad atendida.',
                  },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="p-6 rounded-2xl bg-white/5 border border-white/10"
                  >
                    <h4 className="font-bold text-text-primary mb-3">{item.title}</h4>
                    <p className="text-text-secondary text-sm font-light leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Visión */}
          <section className="mb-16">
            <div className="glass-panel rounded-3xl p-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-10 h-10 rounded-xl bg-accent-chess/20 text-accent-chess flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                  <Globe className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-text-primary">Nuestra Visión</h3>
              </div>
              <p className="text-text-secondary font-light leading-relaxed mb-8">
                Ser un referente global en la integración de conocimiento para el desarrollo, donde la
                tecnología, el deporte cognitivo, la robótica y la cultura se unen para construir un futuro
                más consciente y conectado.
              </p>
            </div>
          </section>

          <div className="text-center">
            <Link
              href="/actividad"
              className="btn-accent rounded-xl inline-block"
            >
              Explorar actividad <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
