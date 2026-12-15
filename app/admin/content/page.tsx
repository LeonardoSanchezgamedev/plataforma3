'use client';

import { getContentItems, createContentItem, deleteContentItem } from '@/actions/content-items';
import { getAreas } from '@/actions/impact-metrics';
import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ContentPage() {
  const [items, setItems] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterArea, setFilterArea] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [itemsResult, areasResult] = await Promise.all([
      getContentItems(),
      getAreas(),
    ]);

    if (itemsResult.data) setItems(itemsResult.data);
    if (areasResult.data) setAreas(areasResult.data);
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await createContentItem(formData);
    if (result.success) {
      loadData();
      e.currentTarget.reset();
    } else {
      alert(result.error || 'Error al crear contenido');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Estás seguro de eliminar este contenido?')) return;
    await deleteContentItem(id);
    loadData();
  }

  const filteredItems = filterArea
    ? items.filter((i) => i.areas?.slug === filterArea)
    : items;

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="space-y-10 px-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">Gestión de Contenido</h1>
        <p className="text-text-secondary font-light">Administra artículos y publicaciones del sitio.</p>
      </div>

      <div className="glass-panel rounded-3xl p-8">
        <form onSubmit={handleCreate} className="space-y-6 grid md:grid-cols-4 gap-6">
          <div className="flex flex-col">
            <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Título</label>
            <input
              name="title"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              required
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Slug</label>
            <input
              name="slug"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              required
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Área</label>
            <select
              name="area_id"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            >
              <option value="">Sin área</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Estado</label>
            <select name="status" className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light">
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Contenido</label>
            <textarea
              name="content"
              rows={3}
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            />
          </div>
          <button
            type="submit"
            className="btn-accent rounded-xl"
          >
            <Plus className="w-5 h-5 mr-2" /> Crear
          </button>
        </form>

        <div className="flex items-end pt-4">
          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
          >
            <option value="">Todas las áreas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/3">
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Título</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Área</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Estado</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr
                key={item.id}
                className="border-b border-white/5 hover:bg-white/3 transition-all duration-300"
              >
                <td className="px-6 py-4 text-text-primary font-medium">{item.title}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold text-white`}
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
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-text-muted hover:text-red-400 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-text-secondary text-center font-light">
                  No hay contenido disponible.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
