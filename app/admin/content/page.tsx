'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Pencil, X, Blocks, FileText } from 'lucide-react';
import {
  deleteContentItem,
  getContentItems,
  setContentStatus,
  upsertContentItem,
} from '@/actions/content-items';
import { getAreas } from '@/actions/impact-metrics';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  inputClass,
  labelClass,
  thClass,
} from '@/components/admin/ui';
import { ContentBlockEditor } from '@/components/admin/content-block-editor';
import {
  blocksToMarkdown,
  parseBlocks,
  validateBlocks,
  type ContentBlock,
} from '@/lib/content-blocks';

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

  // Formulario (crear / editar)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [areaId, setAreaId] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [mode, setMode] = useState<'blocks' | 'legacy'>('blocks');
  const [content, setContent] = useState('');
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [saving, setSaving] = useState(false);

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

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setAreaId('');
    setStatus('draft');
    setMode('blocks');
    setContent('');
    setBlocks([]);
  }

  function startEdit(item: any) {
    setError('');
    setSuccess('');
    setEditingId(item.id);
    setTitle(item.title ?? '');
    setSlug(item.slug ?? '');
    setAreaId(item.area_id ?? '');
    setStatus(item.status === 'published' ? 'published' : 'draft');
    const parsed = parseBlocks(item.blocks);
    setBlocks(parsed);
    setMode(parsed.length > 0 ? 'blocks' : 'legacy');
    setContent(item.content ?? '');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchMode(nextMode: 'blocks' | 'legacy') {
    if (nextMode === mode) return;
    if (nextMode === 'legacy' && !content.trim() && blocks.length > 0) {
      setContent(blocksToMarkdown(blocks));
    }
    if (nextMode === 'blocks' && blocks.length === 0 && content.trim()) {
      setBlocks([{ type: 'text', content }]);
    }
    setMode(nextMode);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }

    if (mode === 'blocks') {
      if (blocks.length === 0) {
        setError('Añade al menos un bloque o cambia al modo de texto plano.');
        return;
      }
      const validation = validateBlocks(blocks);
      if (validation) {
        setError(validation);
        return;
      }
    } else if (!content.trim()) {
      setError('Escribe el contenido en Markdown o cambia al modo de bloques.');
      return;
    }

    setSaving(true);
    const wasEditing = Boolean(editingId);

    const result = await upsertContentItem({
      id: editingId,
      title,
      slug,
      area_id: areaId || null,
      status,
      content: mode === 'legacy' ? content : '',
      blocks: mode === 'blocks' ? blocks : [],
    });

    setSaving(false);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    resetForm();
    setSuccess(
      wasEditing
        ? 'Contenido actualizado correctamente.'
        : 'Contenido creado. Ya puedes verlo en /biblioteca si está publicado.'
    );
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

    if (editingId === id) resetForm();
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
        description="Publica artículos en la biblioteca pública con bloques visuales (texto, imagen, GIF, vídeo, enlace, modelo 3D) o en texto plano. Los borradores no se muestran en la web."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-primary">
            {editingId ? 'Editar contenido' : 'Nuevo contenido'}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-text-secondary hover:bg-white/10 hover:text-text-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" /> Cancelar edición
            </button>
          ) : null}
        </div>

        <div className="grid gap-5 md:grid-cols-4">
          <div className="flex flex-col">
            <label className={labelClass} htmlFor="content-title">
              Título
            </label>
            <input
              id="content-title"
              name="title"
              className={inputClass}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <label className={labelClass} htmlFor="content-slug">
              Slug (opcional)
            </label>
            <input
              id="content-slug"
              name="slug"
              className={inputClass}
              placeholder="se-genera-desde-el-titulo"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <label className={labelClass} htmlFor="content-area">
              Área
            </label>
            <select
              id="content-area"
              name="area_id"
              className={inputClass}
              value={areaId}
              onChange={(event) => setAreaId(event.target.value)}
            >
              <option value="">Sin área</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className={labelClass} htmlFor="content-status">
              Estado
            </label>
            <select
              id="content-status"
              name="status"
              className={inputClass}
              value={status}
              onChange={(event) =>
                setStatus(event.target.value === 'published' ? 'published' : 'draft')
              }
            >
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <span className={labelClass}>Modo de edición</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Modo de edición del contenido">
            <button
              type="button"
              onClick={() => switchMode('blocks')}
              aria-pressed={mode === 'blocks'}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
                mode === 'blocks'
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border-white/10 bg-white/5 text-text-secondary hover:text-text-primary'
              }`}
            >
              <Blocks className="h-4 w-4" aria-hidden="true" /> Bloques visuales
            </button>
            <button
              type="button"
              onClick={() => switchMode('legacy')}
              aria-pressed={mode === 'legacy'}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
                mode === 'legacy'
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border-white/10 bg-white/5 text-text-secondary hover:text-text-primary'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" /> Texto plano (Markdown)
            </button>
          </div>
        </div>

        {mode === 'blocks' ? (
          <ContentBlockEditor blocks={blocks} onChange={setBlocks} />
        ) : (
          <div className="flex flex-col">
            <label className={labelClass} htmlFor="content-body">
              Contenido (Markdown)
            </label>
            <textarea
              id="content-body"
              name="content"
              rows={8}
              className={inputClass}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Escribe el artículo en Markdown..."
            />
            <p className="mt-2 text-xs font-light text-text-muted">
              Este texto se guarda en <code>content_items.content</code>. Si el artículo no tiene
              bloques, la web pública muestra este Markdown.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-accent rounded-xl w-full md:w-auto px-8 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {editingId ? (
            <>
              <Pencil className="w-5 h-5" aria-hidden="true" />
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </>
          ) : (
            <>
              <Plus className="w-5 h-5" aria-hidden="true" />
              {saving ? 'Creando...' : 'Crear contenido'}
            </>
          )}
        </button>
      </form>

      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="content-filter">
            Filtrar por área
          </label>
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
        <div className="overflow-x-auto">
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
                filteredItems.map((item) => {
                  const blockCount = parseBlocks(item.blocks).length;
                  return (
                    <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-text-primary font-medium">{item.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs font-light text-text-muted">
                          <span>/{item.slug}</span>
                          {blockCount > 0 ? (
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold">
                              {blockCount} bloque{blockCount === 1 ? '' : 's'}
                            </span>
                          ) : (
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold">
                              Markdown
                            </span>
                          )}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold text-black whitespace-nowrap"
                          style={{ backgroundColor: item.areas?.color_accent || '#71717a' }}
                        >
                          {item.areas?.name || 'Sin área'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            item.status === 'published'
                              ? 'text-green-400 bg-green-500/10 border border-green-500/20'
                              : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                          }`}
                        >
                          {item.status === 'published' ? 'Publicado' : 'Borrador'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="text-text-secondary font-bold text-sm inline-flex items-center gap-1.5 hover:text-text-primary transition-colors"
                          aria-label={`Editar ${item.title}`}
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" /> Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggle(item)}
                          className="text-accent-drones font-bold text-sm inline-flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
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
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="text-text-muted hover:text-red-400 transition-colors"
                          aria-label={`Eliminar ${item.title}`}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

              {!loading && filteredItems.length === 0 && (
                <EmptyRow colSpan={4}>No hay contenido disponible.</EmptyRow>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
