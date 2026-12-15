'use client';

import { getEvents, createEvent, deleteEvent } from '@/actions/events';
import { getAreas } from '@/actions/impact-metrics';
import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [eventsResult, areasResult] = await Promise.all([
      getEvents(),
      getAreas(),
    ]);
    if (eventsResult.data) setEvents(eventsResult.data);
    if (areasResult.data) setAreas(areasResult.data);
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await createEvent(formData);
    if (result.success) {
      loadData();
      e.currentTarget.reset();
    } else {
      alert(result.error || 'Error al crear evento');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Estás seguro de eliminar este evento?')) return;
    await deleteEvent(id);
    loadData();
  }

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="space-y-10 px-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">Gestión de Eventos</h1>
        <p className="text-text-secondary font-light">Administra eventos de PLATAFORMA3.</p>
      </div>

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 space-y-6 grid md:grid-cols-4 gap-6 mb-10">
        <div className="flex flex-col">
          <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Título</label>
          <input name="title" className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light" required />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Fecha</label>
          <input type="datetime-local" name="date" className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light" required />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Ubicación</label>
          <input name="location" className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Área</label>
          <select name="area_id" className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light">
            <option value="">Sin área</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Descripción</label>
          <textarea name="description" rows={3} className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light" />
        </div>
        <button
          type="submit"
          className="btn-accent rounded-xl"
        >
          <Plus className="w-5 h-5 mr-2" /> Crear evento
        </button>
      </form>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/3">
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Título</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Ubicación</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Área</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b border-white/5 hover:bg-white/3 transition-all duration-300">
                <td className="px-6 py-4 text-text-primary font-medium">{event.title}</td>
                <td className="px-6 py-4 text-text-secondary font-light">{new Date(event.date || '').toLocaleDateString('es-ES')}</td>
                <td className="px-6 py-4 text-text-secondary font-light">{event.location || '-'}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: event.areas?.color_accent || '#71717a' }}>
                    {event.areas?.name || 'Sin área'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDelete(event.id)}
                    className="text-text-muted hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-text-secondary text-center font-light">
                  No hay eventos disponibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
