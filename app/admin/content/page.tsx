'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import {
  createContentItem,
  deleteContentItem,
  getContentItems,
  setContentStatus,
} from '@/actions/content-items';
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

interface Area {
  id: string;
  name: string;
  slug: string;
  color_accent: string | null;
}

export default function ContentPage() {
  const [items, setItems] = useState<any[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterArea, setFilterArea] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [itemsResult, areasResult] = await Promise.all([getContentItems(), getAreas()]);
    if (itemsResult.error) setError(itemsResult.error);
    setItems(itemsResult.data ?? []);
    setAreas((areasResult.data ?? []) as Area[]);
    setLoading(false);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');

    const result = await createContentItem(new FormData(form));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    form.reset();
    setSuccess('Contenido creado.');
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este contenido?')) return;
    setError('');
    setSuccess('');

    const result = await deleteContentItem(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Contenido eliminado.');
    loadData();
  }

  async function handleToggle(item: any) {
    setError('');
    setSuccess('');

    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    const result = await setContentStatus(item.id, nextStatus);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess(
      nextStatus === 'published'
        ? 'Publicado: ya aparece en la biblioteca.'
        : 'Movido a borrador: ya no aparece en la biblioteca.'
    );
    loadData();
  }

  const filteredItems = filterArea
    ? items.filter((item) => item.areas?.slug === filterArea)
    : items;

  return (
    <div className="space-y-8 max-w-7xl">
      <AdminHeader
        title="Contenido"
        description="Publica artículos en la biblioteca pública. Los borradores no se muestran en la web."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 grid md:grid-cols-4 gap-5">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-title">Título</label>
          <input id="content-title" name="title" className={inputClass} required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-slug">Slug (opcional)</label>
          <input
            id="content-slug"
            name="slug"
            className={inputClass}
            placeholder="se-genera-desde-el-titulo"
          />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-area">Área</label>
          <select id="content-area" name="area_id" className={inputClass}>
            <option value="">Sin área</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-status">Estado</label>
          <select id="content-status" name="status" className={inputClass} defaultValue="draft">
            <option value="draft">Borrador</option>
            <option value="published">Publicado</option>
          </select>
        </div>
        <div className="flex flex-col md:col-span-4">
          <label className={labelClass} htmlFor="content-body">Contenido</label>
          <textarea id="content-body" name="content" rows={4} className={inputClass} />
        </div>
        <button type="submit" className="btn-accent rounded-xl md:col-span-4 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" aria-hidden="true" /> Crear contenido
        </button>
      </form>

      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-filter">Filtrar por área</label>
          <select
            id="content-filter"
            value={filterArea}
            onChange={(event) => setFilterArea(event.target.value)}
            className={inputClass}
          >
            <option value="">Todas las áreas</option>
            {areas.map((area) => (
              <option key={area.id} value={area.slug}>
                {area.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-text-muted text-sm font-light">
          {filteredItems.length} de {items.length} elementos
        </p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Título</th>
              <th className={thClass}>Área</th>
              <th className={thClass}>Estado</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={4}>Cargando...</EmptyRow>}

            {!loading &&
              filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-text-primary font-medium">{item.title}</td>
                  <td className="px-6 py-4">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold text-black"
                      style={{ backgroundColor: item.areas?.color_accent || '#71717a' }}
                    >
                      {item.areas?.name || 'Sin área'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.status === 'published'
                          ? 'text-green-400 bg-green-500/10 border border-green-500/20'
                          : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                      }`}
                    >
                      {item.status === 'published' ? 'Publicado' : 'Borrador'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button
                      onClick={() => handleToggle(item)}
                      className="text-accent-drones font-bold text-sm inline-flex items-center gap-2 hover:text-cyan-400 transition-colors"
                    >
                      {item.status === 'published' ? (
                        <>
                          <EyeOff className="w-4 h-4" aria-hidden="true" /> Despublicar
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" aria-hidden="true" /> Publicar
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                      aria-label={`Eliminar ${item.title}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && filteredItems.length === 0 && (
              <EmptyRow colSpan={4}>No hay contenido disponible.</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
