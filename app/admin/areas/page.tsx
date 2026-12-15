'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Save, X } from 'lucide-react';
import {
  createArea,
  deleteArea,
  listAreas,
  updateArea,
} from '@/actions/areas';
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

interface Area {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color_accent: string | null;
}

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const result = await listAreas();
    if (result.error) setError(result.error);
    setAreas((result.data ?? []) as Area[]);
    setLoading(false);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');

    const result = await createArea(new FormData(form));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    form.reset();
    setSuccess('Área creada. Ya aparece como pestaña en /actividad.');
    load();
  }

  async function handleUpdate(id: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const result = await updateArea(id, new FormData(event.currentTarget));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setEditing(null);
    setSuccess('Área actualizada.');
    load();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar el área "${name}"? El contenido asociado quedará sin área.`)) return;
    setError('');
    setSuccess('');

    const result = await deleteArea(id);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Área eliminada.');
    load();
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Actividad y áreas"
        description="Cada área aparece como una pestaña en /actividad. Crea una nueva para añadir disciplinas sin tocar código."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 grid md:grid-cols-5 gap-5">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="area-name">Nombre</label>
          <input id="area-name" name="name" className={inputClass} placeholder="Ej. Ciencias" required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="area-slug">Slug</label>
          <input id="area-slug" name="slug" className={inputClass} placeholder="ciencias" />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="area-color">Color de acento</label>
          <input
            id="area-color"
            name="color_accent"
            type="color"
            defaultValue="#22d3ee"
            className="w-full h-[46px] px-2 py-1 rounded-2xl bg-white/5 border border-white/10"
          />
        </div>
        <div className="flex flex-col md:col-span-2">
          <label className={labelClass} htmlFor="area-description">Descripción</label>
          <input id="area-description" name="description" className={inputClass} placeholder="Descripción breve" />
        </div>
        <button type="submit" className="btn-accent rounded-xl md:col-span-5 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" aria-hidden="true" /> Crear área
        </button>
      </form>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Área</th>
              <th className={thClass}>Slug</th>
              <th className={thClass}>Color</th>
              <th className={thClass}>Descripción</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={5}>Cargando...</EmptyRow>}

            {!loading &&
              areas.map((area) =>
                editing === area.id ? (
                  <tr key={area.id} className="border-b border-white/5">
                    <td colSpan={5} className="p-6">
                      <form
                        onSubmit={(event) => handleUpdate(area.id, event)}
                        className="grid md:grid-cols-5 gap-4 items-end"
                      >
                        <div className="flex flex-col">
                          <label className={labelClass}>Nombre</label>
                          <input name="name" defaultValue={area.name} className={inputClass} required />
                        </div>
                        <div className="flex flex-col">
                          <label className={labelClass}>Slug</label>
                          <input name="slug" defaultValue={area.slug} className={inputClass} />
                        </div>
                        <div className="flex flex-col">
                          <label className={labelClass}>Color</label>
                          <input
                            name="color_accent"
                            type="color"
                            defaultValue={area.color_accent ?? '#22d3ee'}
                            className="w-full h-[46px] px-2 py-1 rounded-2xl bg-white/5 border border-white/10"
                          />
                        </div>
                        <div className="flex flex-col md:col-span-2">
                          <label className={labelClass}>Descripción</label>
                          <input
                            name="description"
                            defaultValue={area.description ?? ''}
                            className={inputClass}
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-3 bg-accent-drones text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors text-sm flex items-center justify-center gap-2 md:col-span-3"
                        >
                          <Save className="w-4 h-4" aria-hidden="true" /> Guardar cambios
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
                  <tr key={area.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-text-primary font-medium">{area.name}</td>
                    <td className={tdClass}>{area.slug}</td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-block w-6 h-6 rounded-full border border-white/20"
                        style={{ backgroundColor: area.color_accent ?? '#22d3ee' }}
                        aria-label={area.color_accent ?? ''}
                      />
                    </td>
                    <td className={tdClass}>{area.description || '—'}</td>
                    <td className="px-6 py-4 text-right space-x-4">
                      <button
                        onClick={() => setEditing(area.id)}
                        className="text-accent-drones font-bold hover:text-cyan-400 transition-colors text-sm inline-flex items-center gap-2"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" /> Editar
                      </button>
                      <button
                        onClick={() => handleDelete(area.id, area.name)}
                        className="text-text-muted hover:text-red-400 transition-colors"
                        aria-label={`Eliminar ${area.name}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                )
              )}

            {!loading && areas.length === 0 && (
              <EmptyRow colSpan={5}>
                No hay áreas todavía. Crea la primera con el formulario de arriba.
              </EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
