import type { Metadata } from 'next';
import { Users, Award, Clock, TrendingUp } from 'lucide-react';
import { aggregateMetrics, fetchMetrics } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Impacto | PLATAFORMA3',
  description: 'Métricas de alcance y desarrollo de las actividades de PLATAFORMA3.',
};

const ICONS = [Users, Award, Clock, TrendingUp];
const COLORS = ['#22d3ee', '#f59e0b', '#22c55e', '#e879f9'];

const FALLBACK_METRICS = [
  { name: 'Participantes activos', value: 0, unit: 'personas' },
  { name: 'Eventos realizados', value: 0, unit: 'eventos' },
  { name: 'Horas de formación', value: 0, unit: 'horas' },
];

export default async function ImpactoPage() {
  const metrics = await fetchMetrics();
  const totals = aggregateMetrics(metrics);

  // Si aún no hay datos en Supabase, mostramos las métricas base en cero.
  const display = totals.length > 0 ? totals : FALLBACK_METRICS;

  // Desglose por área
  const byArea = new Map<
    string,
    { name: string; color: string; values: Record<string, number> }
  >();

  for (const metric of metrics) {
    const areaName = metric.areas?.name ?? 'General';
    const key = metric.areas?.slug ?? 'general';
    const entry =
      byArea.get(key) ??
      {
        name: areaName,
        color: metric.areas?.color_accent ?? '#a1a1aa',
        values: {},
      };
    entry.values[metric.metric_name] = Number(metric.value ?? 0);
    byArea.set(key, entry);
  }

  const areaRows = Array.from(byArea.values());
  const formatter = new Intl.NumberFormat('es-ES');

  return (
    <main className="min-h-screen bg-background relative">
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-text-muted mb-4">
              Impacto
            </p>
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary mb-6 tracking-tighter">
              Nuestro impacto
            </h1>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto font-light leading-relaxed">
              Métricas de alcance y desarrollo de nuestras áreas de actividad.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {display.map((metric, i) => {
              const Icon = ICONS[i % ICONS.length];
              const color = COLORS[i % COLORS.length];
              return (
                <div key={metric.name} className="glass-panel rounded-3xl p-10 text-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-8"
                    style={{
                      backgroundColor: `${color}15`,
                      color,
                      boxShadow: `0 0 30px ${color}25`,
                    }}
                  >
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="text-4xl md:text-5xl font-bold text-text-primary mb-3 tracking-tight">
                    {formatter.format(metric.value)}
                  </div>
                  <div className="text-text-secondary font-bold text-lg mb-1">{metric.name}</div>
                  <div className="text-text-muted text-sm font-light">{metric.unit}</div>
                </div>
              );
            })}
          </div>

          {areaRows.length > 0 && (
            <div className="mt-16 glass-panel rounded-3xl overflow-hidden">
              <div className="px-8 py-6 border-b border-white/5">
                <h2 className="text-xl font-bold text-text-primary">Desglose por área</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="px-8 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">
                        Área
                      </th>
                      <th className="px-8 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">
                        Métrica
                      </th>
                      <th className="px-8 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">
                        Valor
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {areaRows.flatMap((area) =>
                      Object.entries(area.values).map(([metricName, value]) => (
                        <tr key={`${area.name}-${metricName}`} className="border-b border-white/5">
                          <td className="px-8 py-4">
                            <span
                              className="px-3 py-1 rounded-full text-xs font-bold text-black"
                              style={{ backgroundColor: area.color }}
                            >
                              {area.name}
                            </span>
                          </td>
                          <td className="px-8 py-4 text-text-secondary font-light">{metricName}</td>
                          <td className="px-8 py-4 text-text-primary font-bold text-right">
                            {formatter.format(value)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-16 border-t border-white/5 pt-8">
            <p className="text-text-muted text-sm font-light text-center">
              Las métricas se actualizan desde el panel de administración.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
