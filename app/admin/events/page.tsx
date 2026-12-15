'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createEvent, deleteEvent, getEvents } from '@/actions/events';
import { getAreas } from '@/actions/impact-metrics';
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

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [eventsResult, areasResult] = await Promise.all([getEvents(), getAreas()]);
    if (eventsResult.error) setError(eventsResult.error);
    setEvents(eventsResult.data ?? []);
    setAreas(areasResult.data ?? []);
    setLoading(false);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');

    const result = await createEvent(new FormData(form));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    form.reset();
    setSuccess('Evento creado.');
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este evento?')) return;
    setError('');
    setSuccess('');

    const result = await deleteEvent(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Evento eliminado.');
    loadData();
  }

  return (
    <div className="space-y-8 max-w-7xl">
      <AdminHeader title="Eventos" description="Crea y elimina los eventos de PLATAFORMA3." />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 grid md:grid-cols-4 gap-5">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="event-title">Título</label>
          <input id="event-title" name="title" className={inputClass} required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="event-date">Fecha y hora</label>
          <input id="event-date" type="datetime-local" name="date" className={inputClass} required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="event-location">Ubicación</label>
          <input id="event-location" name="location" className={inputClass} />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="event-area">Área</label>
          <select id="event-area" name="area_id" className={inputClass}>
            <option value="">Sin área</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col md:col-span-4">
          <label className={labelClass} htmlFor="event-description">Descripción</label>
          <textarea id="event-description" name="description" rows={3} className={inputClass} />
        </div>
        <button type="submit" className="btn-accent rounded-xl md:col-span-4 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" aria-hidden="true" /> Crear evento
        </button>
      </form>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Título</th>
              <th className={thClass}>Fecha</th>
              <th className={thClass}>Ubicación</th>
              <th className={thClass}>Área</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={5}>Cargando...</EmptyRow>}

            {!loading &&
              events.map((event) => (
                <tr key={event.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-text-primary font-medium">{event.title}</td>
                  <td className={tdClass}>
                    {event.date
                      ? new Date(event.date).toLocaleString('es-ES', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </td>
                  <td className={tdClass}>{event.location || '—'}</td>
                  <td className="px-6 py-4">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold text-black"
                      style={{ backgroundColor: event.areas?.color_accent || '#71717a' }}
                    >
                      {event.areas?.name || 'Sin área'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(event.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                      aria-label={`Eliminar ${event.title}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && events.length === 0 && (
              <EmptyRow colSpan={5}>No hay eventos disponibles.</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
