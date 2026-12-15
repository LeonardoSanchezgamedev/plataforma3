'use client';

import { motion } from 'framer-motion';
import { Users, Award, Clock, TrendingUp, Monitor, Brain, Bot, Calendar, CreditCard, Users as UsersIcon } from 'lucide-react';

const adminMetrics = [
  { label: 'Usuarios registrados', value: '0', icon: Users, color: '#22d3ee' },
  { label: 'Contenido publicado', value: '0', icon: Monitor, color: '#f59e0b' },
  { label: 'Eventos activos', value: '0', icon: Calendar, color: '#22c55e' },
  { label: 'Donantes', value: '0', icon: CreditCard, color: '#e879f9' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-10 px-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">Panel de Administración</h1>
        <p className="text-text-secondary font-light">Gestiona el contenido, eventos y usuarios de PLATAFORMA3.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {adminMetrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-8"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6`}
                 style={{ backgroundColor: metric.color + '15', color: metric.color, boxShadow: `0 0 25px ${metric.color}25` }}>
              <metric.icon className="w-6 h-6" />
            </div>
            <div className="text-3xl md:text-4xl font-bold text-text-primary mb-2 tracking-tight">{metric.value}</div>
            <div className="text-text-secondary font-light text-sm">{metric.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass-panel rounded-3xl p-8">
          <h3 className="font-bold text-text-primary mb-6">Acciones rápidas</h3>
          <div className="space-y-4">
            <a href="/admin/content" className="flex items-center justify-between p-5 rounded-2xl border border-white/10 text-text-secondary hover:text-accent-drones hover:bg-white/5 hover:border-accent-drones/30 transition-all duration-300">
              <span>Gestionar contenido</span>
              <span className="w-5 h-5 text-text-muted">→</span>
            </a>
            <a href="/admin/events" className="flex items-center justify-between p-5 rounded-2xl border border-white/10 text-text-secondary hover:text-accent-drones hover:bg-white/5 hover:border-accent-drones/30 transition-all duration-300">
              <span>Gestionar eventos</span>
              <span className="w-5 h-5 text-text-muted">→</span>
            </a>
            <a href="/admin/impact-metrics" className="flex items-center justify-between p-5 rounded-2xl border border-white/10 text-text-secondary hover:text-accent-drones hover:bg-white/5 hover:border-accent-drones/30 transition-all duration-300">
              <span>Actualizar métricas</span>
              <span className="w-5 h-5 text-text-muted">→</span>
            </a>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-8">
          <h3 className="font-bold text-text-primary mb-6">Áreas de actividad</h3>
          <div className="space-y-4">
            {[
              { name: 'Drones', color: '#22d3ee', icon: Monitor },
              { name: 'Ajedrez', color: '#f59e0b', icon: Brain },
              { name: 'Robótica', color: '#22c55e', icon: Bot },
              { name: 'Cultura', color: '#e879f9', icon: UsersIcon },
            ].map((area) => {
              const Icon = area.icon;
              return (
                <div key={area.name} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-accent-drones/30 hover:bg-white/10 transition-all duration-300">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center`} style={{ backgroundColor: area.color + '20' }}>
                    <Icon className="w-5 h-5" style={{ color: area.color }} />
                  </div>
                  <span className="text-text-secondary font-medium">{area.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
