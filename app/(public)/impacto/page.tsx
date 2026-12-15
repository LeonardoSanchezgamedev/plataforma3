'use client';

import { motion } from 'framer-motion';
import { Users, Award, Clock, TrendingUp } from 'lucide-react';

const metrics = [
  {
    label: 'Participantes activos',
    value: '0+',
    unit: 'personas',
    icon: Users,
    areaColor: '#22d3ee',
  },
  {
    label: 'Eventos realizados',
    value: '0+',
    unit: 'eventos',
    icon: Award,
    areaColor: '#f59e0b',
  },
  {
    label: 'Horas de formación',
    value: '0+',
    unit: 'horas',
    icon: Clock,
    areaColor: '#22c55e',
  },
  {
    label: 'Comunidades conectadas',
    value: '0+',
    unit: 'regiones',
    icon: TrendingUp,
    areaColor: '#e879f9',
  },
];

export default function ImpactoPage() {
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
              Nuestro impacto
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-text-secondary max-w-2xl mx-auto font-light leading-relaxed"
            >
              Métricas de alcance y desarrollo de nuestras áreas de actividad.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, i) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                className="glass-panel rounded-3xl p-10 text-center"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-8`}
                  style={{
                    backgroundColor: metric.areaColor + '15',
                    color: metric.areaColor,
                    boxShadow: `0 0 30px ${metric.areaColor}25`,
                  }}
                >
                  <metric.icon className="w-7 h-7" />
                </div>
                <div className="text-4xl md:text-5xl font-bold text-text-primary mb-3 tracking-tight">
                  {metric.value}
                </div>
                <div className="text-text-secondary font-bold text-lg mb-1">{metric.label}</div>
                <div className="text-text-muted text-sm font-light">{metric.unit}</div>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 border-t border-white/5 pt-8">
            <p className="text-text-muted text-sm font-light text-center">
              Las métricas se actualizan periódicamente desde el panel de administración.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
