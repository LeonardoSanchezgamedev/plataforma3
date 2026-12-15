'use client';

import { useEffect, useState } from 'react';
import { Edit3, Save, Trash2, X, Plus } from 'lucide-react';
import {
  createImpactMetric,
  deleteImpactMetric,
  getAreas,
  getImpactMetrics,
  updateImpactMetric,
} from '@/actions/impact-metrics';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  inputClass,
  labelClass,
  tdClass,
  thClass,
} from '@/components/admin/ui';

export default function ImpactMetricsPage() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [metricsResult, areasResult] = await Promise.all([getImpactMetrics(), getAreas()]);
    if (metricsResult.error) setError(metricsResult.error);
    setMetrics(metricsResult.data ?? []);
    setAreas(areasResult.data ?? []);
    setLoading(false);
  }

  async function handleUpdate(id: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const result = await updateImpactMetric(id, new FormData(event.currentTarget));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setEditing(null);
    setSuccess('Métrica actualizada. Ya se ve en /impacto.');
    loadData();
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');

    const result = await createImpactMetric(new FormData(form));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    form.reset();
    setSuccess('Métrica creada.');
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta métrica?')) return;
    setError('');
    setSuccess('');

    const result = await deleteImpactMetric(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Métrica eliminada.');
    loadData();
  }

  return (
    <div className="space-y-8 max-w-7xl">
      <AdminHeader
        title="Métricas de impacto"
        description="Los valores que edites aquí se suman y se muestran en la página pública /impacto."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 grid md:grid-cols-5 gap-5">
        <div className="flex flex-col md:col-span-2">
          <label className={labelClass} htmlFor="metric-name">Métrica</label>
          <input id="metric-name" name="metric_name" className={inputClass} placeholder="Ej. Voluntarios activos" required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="metric-area">Área</label>
          <select id="metric-area" name="area_id" className={inputClass} required>
            <option value="">Selecciona…</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="metric-value">Valor</label>
          <input id="metric-value" name="value" type="number" step="any" className={inputClass} defaultValue={0} />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="metric-unit">Unidad</label>
          <input id="metric-unit" name="unit" className={inputClass} placeholder="personas" />
        </div>
        <button type="submit" className="btn-accent rounded-xl md:col-span-5 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" aria-hidden="true" /> Crear métrica
        </button>
      </form>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Métrica</th>
              <th className={thClass}>Área</th>
              <th className={thClass}>Valor</th>
              <th className={thClass}>Unidad</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={5}>Cargando...</EmptyRow>}

            {!loading &&
              metrics.map((metric) =>
                editing === metric.id ? (
                  <tr key={metric.id} className="border-b border-white/5">
                    <td colSpan={5} className="p-6">
                      <form
                        onSubmit={(event) => handleUpdate(metric.id, event)}
                        className="grid md:grid-cols-5 gap-4 items-end"
                      >
                        <div className="flex flex-col md:col-span-2">
                          <label className={labelClass}>Métrica</label>
                          <input name="metric_name" defaultValue={metric.metric_name} className={inputClass} required />
                        </div>
                        <div className="flex flex-col">
                          <label className={labelClass}>Área</label>
                          <select name="area_id" defaultValue={metric.area_id} className={inputClass}>
                            {areas.map((area) => (
                              <option key={area.id} value={area.id}>
                                {area.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col">
                          <label className={labelClass}>Valor</label>
                          <input name="value" type="number" step="any" defaultValue={metric.value ?? 0} className={inputClass} required />
                        </div>
                        <div className="flex flex-col">
                          <label className={labelClass}>Unidad</label>
                          <input name="unit" defaultValue={metric.unit ?? ''} className={inputClass} />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-3 bg-accent-drones text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors text-sm flex items-center justify-center gap-2 md:col-span-3"
                        >
                          <Save className="w-4 h-4" aria-hidden="true" /> Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="px-4 py-3 text-text-muted hover:text-text-primary transition-colors text-sm flex items-center justify-center gap-2 md:col-span-2"
                        >
                          <X className="w-4 h-4" aria-hidden="true" /> Cancelar
                        </button>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={metric.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-text-primary font-medium">{metric.metric_name}</td>
                    <td className={tdClass}>{metric.areas?.name || 'Sin área'}</td>
                    <td className="px-6 py-4 text-text-primary font-bold">{metric.value ?? 0}</td>
                    <td className={tdClass}>{metric.unit || '—'}</td>
                    <td className="px-6 py-4 text-right space-x-4">
                      <button
                        onClick={() => setEditing(metric.id)}
                        className="text-accent-drones font-bold hover:text-cyan-400 transition-colors text-sm inline-flex items-center gap-2"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" /> Editar
                      </button>
                      <button
                        onClick={() => handleDelete(metric.id)}
                        className="text-text-muted hover:text-red-400 transition-colors"
                        aria-label={`Eliminar ${metric.metric_name}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                )
              )}

            {!loading && metrics.length === 0 && (
              <EmptyRow colSpan={5}>No hay métricas todavía.</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
