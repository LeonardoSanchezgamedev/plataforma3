'use client';

import { getImpactMetrics, updateImpactMetric, getAreas } from '@/actions/impact-metrics';
import { useState, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ImpactMetricsPage() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [metricsResult, areasResult] = await Promise.all([
      getImpactMetrics(),
      getAreas(),
    ]);
    if (metricsResult.data) setMetrics(metricsResult.data);
    if (areasResult.data) setAreas(areasResult.data);
    setLoading(false);
  }

  async function handleUpdate(id: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await updateImpactMetric(id, formData);
    if (result.success) {
      setEditing(null);
      loadData();
    } else {
      alert(result.error || 'Error al actualizar métrica');
    }
  }

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="space-y-10 px-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">Métricas de Impacto</h1>
        <p className="text-text-secondary font-light">Edita las métricas mostradas en la página pública de impacto.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/3">
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Métrica</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Área</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Valor</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Unidad</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => {
              const isEditing = editing === metric.id;
              if (isEditing) {
                return (
                  <tr key={metric.id} className="border-b border-white/5">
                    <td className="px-6 py-4">
                      <form onSubmit={(e) => handleUpdate(metric.id, e)} className="flex flex-col gap-3">
                        <input
                          name="metric_name"
                          defaultValue={metric.metric_name}
                          className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                          required
                        />
                      </form>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        name="area_id"
                        defaultValue={metric.area_id}
                        className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                      >
                        {areas.map((a) => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        name="value"
                        type="number"
                        defaultValue={metric.value}
                        className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                        required
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        name="unit"
                        defaultValue={metric.unit}
                        className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                        required
                      />
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-accent-drones text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors text-sm"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => setEditing(null)}
                        className="px-4 py-2 text-text-muted hover:text-text-primary transition-colors text-sm"
                      >
                        Cancelar
                      </button>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={metric.id} className="border-b border-white/5 hover:bg-white/3 transition-all duration-300">
                  <td className="px-6 py-4 text-text-primary font-medium">{metric.metric_name}</td>
                  <td className="px-6 py-4 text-text-secondary font-light">{metric.areas?.name || 'Sin área'}</td>
                  <td className="px-6 py-4 text-text-primary">{metric.value}</td>
                  <td className="px-6 py-4 text-text-secondary font-light">{metric.unit}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setEditing(metric.id)}
                      className="text-accent-drones font-bold hover:text-cyan-400 transition-colors text-sm flex items-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" /> Editar
                    </button>
                  </td>
                </tr>
              );
            })}
            {metrics.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-text-secondary text-center font-light">
                  No hay métricas disponibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
