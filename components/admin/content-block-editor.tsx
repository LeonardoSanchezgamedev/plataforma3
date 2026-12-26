'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Type,
  Video,
  Box,
  Film,
  Upload,
} from 'lucide-react';
import {
  BLOCK_TYPE_LABELS,
  detectModelFormat,
  detectVideoProvider,
  type BlockType,
  type ContentBlock,
} from '@/lib/content-blocks';
import { uploadMedia } from '@/lib/supabase/upload';
import { inputClass, labelClass } from '@/components/admin/ui';

const ADD_BUTTONS: Array<{ type: BlockType; label: string; icon: typeof Type }> = [
  { type: 'text', label: 'Texto', icon: Type },
  { type: 'image', label: 'Imagen', icon: ImageIcon },
  { type: 'gif', label: 'GIF', icon: Film },
  { type: 'video', label: 'Vídeo', icon: Video },
  { type: 'link', label: 'Enlace', icon: Link2 },
  { type: 'model3d', label: 'Modelo 3D', icon: Box },
];

function createBlock(type: BlockType): ContentBlock {
  switch (type) {
    case 'text':
      return { type: 'text', content: '' };
    case 'image':
      return { type: 'image', url: '', alt: '' };
    case 'gif':
      return { type: 'gif', url: '', alt: '' };
    case 'video':
      return { type: 'video', url: '', provider: 'youtube' };
    case 'link':
      return { type: 'link', url: '', title: '' };
    case 'model3d':
      return { type: 'model3d', url: '', format: 'glb' };
  }
}

const smallLabel = 'text-[10px] font-bold uppercase tracking-wider text-text-secondary';
const fileInputClass =
  'block w-full text-xs text-text-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-bold file:text-text-primary hover:file:bg-white/15';

export function ContentBlockEditor({
  blocks,
  onChange,
}: {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<Record<number, string>>({});
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  function update(index: number, next: ContentBlock) {
    const copy = blocks.slice();
    copy[index] = next;
    onChange(copy);
  }

  function addBlock(type: BlockType) {
    onChange([...blocks, createBlock(type)]);
    setPreviewIndex(null);
  }

  function removeBlock(index: number) {
    onChange(blocks.filter((_, i) => i !== index));
    setPreviewIndex(null);
    setUploadError({});
  }

  function moveBlock(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = blocks.slice();
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
    setPreviewIndex(null);
  }

  function handleDrop(targetIndex: number, event: React.DragEvent) {
    event.preventDefault();
    const from = dragIndex ?? Number(event.dataTransfer.getData('text/plain'));
    setDragIndex(null);
    setDragOverIndex(null);
    if (!Number.isInteger(from) || from < 0 || from >= blocks.length || from === targetIndex) return;
    const copy = blocks.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
    setPreviewIndex(null);
  }

  async function handleUpload(
    index: number,
    field: 'url' | 'poster' | 'thumbnail',
    file: File | null,
    folder: 'content' | 'posters' | 'thumbnails',
    kind: 'image' | 'gif' | 'model'
  ) {
    if (!file) return;
    const key = `${index}-${field}`;
    setUploading(key);
    setUploadError((prev) => ({ ...prev, [index]: '' }));

    const result = await uploadMedia(file, folder, kind);
    setUploading(null);

    if ('error' in result) {
      setUploadError((prev) => ({ ...prev, [index]: result.error }));
      return;
    }

    const block = blocks[index];
    if (!block) return;

    if (field === 'url') {
      if (block.type === 'model3d') {
        update(index, { ...block, url: result.data.url, format: detectModelFormat(file.name) });
      } else if (block.type === 'image' || block.type === 'gif') {
        update(index, { ...block, url: result.data.url });
      }
    } else if (field === 'poster' && block.type === 'model3d') {
      update(index, { ...block, poster: result.data.url });
    } else if (field === 'thumbnail' && block.type === 'link') {
      update(index, { ...block, thumbnail: result.data.url });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold uppercase tracking-wider text-text-secondary">
          Añadir bloque:
        </span>
        {ADD_BUTTONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => addBlock(item.type)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold text-text-primary transition-colors hover:border-[var(--accent)]/50 hover:bg-white/10"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-sm font-light text-text-muted">
          Todavía no hay bloques. Añade texto, imágenes, vídeos, enlaces o modelos 3D arriba.
        </div>
      ) : null}

      {blocks.map((block, index) => {
        const uploadKey = `${index}-url`;
        const isUploading = uploading === uploadKey;
        const isDragOver = dragOverIndex === index && dragIndex !== index;

        return (
          <div
            key={index}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOverIndex(index);
            }}
            onDragLeave={() => setDragOverIndex((current) => (current === index ? null : current))}
            onDrop={(event) => handleDrop(index, event)}
            className={`rounded-2xl border bg-white/[0.03] p-5 transition-colors ${
              isDragOver ? 'border-[var(--accent)] bg-white/[0.06]' : 'border-white/10'
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', String(index));
                    setDragIndex(index);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className="cursor-grab rounded-lg p-1.5 text-text-muted hover:bg-white/5 hover:text-text-primary active:cursor-grabbing"
                  title="Arrastra para reordenar"
                  aria-label={`Arrastrar bloque ${index + 1} para reordenar`}
                  role="button"
                  tabIndex={-1}
                >
                  <GripVertical className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                  {index + 1}. {BLOCK_TYPE_LABELS[block.type]}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveBlock(index, -1)}
                  disabled={index === 0}
                  aria-label={`Subir bloque ${index + 1}`}
                  className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-white/10 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBlock(index, 1)}
                  disabled={index === blocks.length - 1}
                  aria-label={`Bajar bloque ${index + 1}`}
                  className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-white/10 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeBlock(index)}
                  aria-label={`Eliminar bloque ${index + 1}`}
                  className="rounded-lg p-2 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Campos según tipo */}
            {block.type === 'text' ? (
              <div className="space-y-3">
                <label className={labelClass} htmlFor={`block-text-${index}`}>
                  Contenido (Markdown)
                </label>
                <textarea
                  id={`block-text-${index}`}
                  rows={5}
                  value={block.content}
                  onChange={(event) => update(index, { ...block, content: event.target.value })}
                  className={inputClass}
                  placeholder="Escribe aquí... Puedes usar **negrita**, listas, enlaces, ## títulos..."
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs font-light text-text-muted">
                    Markdown seguro: el HTML crudo no se interpreta.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewIndex(previewIndex === index ? null : index)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-text-primary hover:bg-white/10"
                    aria-expanded={previewIndex === index}
                  >
                    {previewIndex === index ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Ocultar vista previa
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Vista previa
                      </>
                    )}
                  </button>
                </div>
                {previewIndex === index ? (
                  <div className="prose-p3 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ href, children }) => (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {block.content || '_Sin contenido todavía._'}
                    </ReactMarkdown>
                  </div>
                ) : null}
              </div>
            ) : null}

            {block.type === 'image' || block.type === 'gif' ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <label className={smallLabel} htmlFor={`block-url-${index}`}>
                      URL del archivo {block.type === 'gif' ? '.gif' : 'de imagen'} *
                    </label>
                    <input
                      id={`block-url-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.url}
                      onChange={(event) => update(index, { ...block, url: event.target.value })}
                      placeholder="https://.../archivo"
                    />
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-file-${index}`}>
                      O sube un archivo (máx. 5 MB)
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id={`block-file-${index}`}
                        type="file"
                        accept={block.type === 'gif' ? 'image/gif,.gif' : 'image/jpeg,image/png,image/webp,image/avif'}
                        className={fileInputClass}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          handleUpload(index, 'url', file, 'content', block.type === 'gif' ? 'gif' : 'image');
                          event.target.value = '';
                        }}
                      />
                      {isUploading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--accent)]" aria-hidden="true" />
                      ) : null}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={smallLabel} htmlFor={`block-alt-${index}`}>
                      Texto alternativo * (accesibilidad)
                    </label>
                    <input
                      id={`block-alt-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.alt}
                      onChange={(event) => update(index, { ...block, alt: event.target.value })}
                      placeholder="Describe qué muestra la imagen"
                    />
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-caption-${index}`}>
                      Pie de imagen (opcional)
                    </label>
                    <input
                      id={`block-caption-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.caption ?? ''}
                      onChange={(event) => update(index, { ...block, caption: event.target.value })}
                    />
                  </div>
                </div>
                {block.url ? (
                  <div className="md:col-span-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={block.url}
                      alt={block.alt || 'Vista previa'}
                      className="max-h-48 rounded-xl border border-white/10 object-contain"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            {block.type === 'video' ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={smallLabel} htmlFor={`block-video-url-${index}`}>
                    URL del vídeo *
                  </label>
                  <input
                    id={`block-video-url-${index}`}
                    className={`${inputClass} mt-1.5`}
                    value={block.url}
                    onChange={(event) => {
                      const url = event.target.value;
                      update(index, { ...block, url, provider: detectVideoProvider(url) });
                    }}
                    placeholder="https://www.youtube.com/watch?v=... o https://.../video.mp4"
                  />
                  <p className="mt-1.5 text-xs font-light text-text-muted">
                    Pega un enlace de YouTube, Vimeo o un vídeo directo (.mp4). El proveedor se detecta solo.
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={smallLabel} htmlFor={`block-video-provider-${index}`}>
                      Proveedor
                    </label>
                    <select
                      id={`block-video-provider-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.provider}
                      onChange={(event) =>
                        update(index, {
                          ...block,
                          provider: event.target.value as 'youtube' | 'vimeo' | 'direct',
                        })
                      }
                    >
                      <option value="youtube">YouTube</option>
                      <option value="vimeo">Vimeo</option>
                      <option value="direct">Vídeo directo (MP4/WebM)</option>
                    </select>
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-video-caption-${index}`}>
                      Título / pie del vídeo (opcional)
                    </label>
                    <input
                      id={`block-video-caption-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.caption ?? ''}
                      onChange={(event) => update(index, { ...block, caption: event.target.value })}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {block.type === 'link' ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={smallLabel} htmlFor={`block-link-url-${index}`}>
                    URL de destino *
                  </label>
                  <input
                    id={`block-link-url-${index}`}
                    className={`${inputClass} mt-1.5`}
                    value={block.url}
                    onChange={(event) => update(index, { ...block, url: event.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className={smallLabel} htmlFor={`block-link-title-${index}`}>
                    Título *
                  </label>
                  <input
                    id={`block-link-title-${index}`}
                    className={`${inputClass} mt-1.5`}
                    value={block.title}
                    onChange={(event) => update(index, { ...block, title: event.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={smallLabel} htmlFor={`block-link-desc-${index}`}>
                    Descripción (opcional)
                  </label>
                  <textarea
                    id={`block-link-desc-${index}`}
                    rows={2}
                    className={`${inputClass} mt-1.5`}
                    value={block.description ?? ''}
                    onChange={(event) => update(index, { ...block, description: event.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={smallLabel} htmlFor={`block-link-thumb-${index}`}>
                    Miniatura (opcional)
                  </label>
                  <div className="mt-1.5 grid gap-2 md:grid-cols-2">
                    <input
                      id={`block-link-thumb-${index}`}
                      className={inputClass}
                      value={block.thumbnail ?? ''}
                      onChange={(event) => update(index, { ...block, thumbnail: event.target.value })}
                      placeholder="https://.../miniatura.jpg"
                    />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className={fileInputClass}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        handleUpload(index, 'thumbnail', file, 'thumbnails', 'image');
                        event.target.value = '';
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {block.type === 'model3d' ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <label className={smallLabel} htmlFor={`block-model-url-${index}`}>
                      URL del modelo (.glb / .gltf) *
                    </label>
                    <input
                      id={`block-model-url-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.url}
                      onChange={(event) => {
                        const url = event.target.value;
                        update(index, { ...block, url, format: detectModelFormat(url || block.format) });
                      }}
                      placeholder="https://.../modelo.glb"
                    />
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-model-file-${index}`}>
                      O sube un modelo (máx. 20 MB)
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id={`block-model-file-${index}`}
                        type="file"
                        accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                        className={fileInputClass}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          handleUpload(index, 'url', file, 'content', 'model');
                          event.target.value = '';
                        }}
                      />
                      {isUploading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--accent)]" aria-hidden="true" />
                      ) : null}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={smallLabel} htmlFor={`block-model-format-${index}`}>
                      Formato
                    </label>
                    <select
                      id={`block-model-format-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.format}
                      onChange={(event) =>
                        update(index, { ...block, format: event.target.value === 'gltf' ? 'gltf' : 'glb' })
                      }
                    >
                      <option value="glb">GLB (recomendado)</option>
                      <option value="gltf">glTF</option>
                    </select>
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-model-caption-${index}`}>
                      Leyenda accesible (opcional)
                    </label>
                    <input
                      id={`block-model-caption-${index}`}
                      className={`${inputClass} mt-1.5`}
                      value={block.caption ?? ''}
                      onChange={(event) => update(index, { ...block, caption: event.target.value })}
                      placeholder="Ej.: Engranaje impreso en 3D"
                    />
                  </div>
                  <div>
                    <label className={smallLabel} htmlFor={`block-model-poster-${index}`}>
                      Póster de carga (opcional)
                    </label>
                    <div className="mt-1.5 grid gap-2">
                      <input
                        id={`block-model-poster-${index}`}
                        className={inputClass}
                        value={block.poster ?? ''}
                        onChange={(event) => update(index, { ...block, poster: event.target.value })}
                        placeholder="https://.../poster.jpg"
                      />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className={fileInputClass}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          handleUpload(index, 'poster', file, 'posters', 'image');
                          event.target.value = '';
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {uploadError[index] ? (
              <p role="alert" className="mt-3 text-xs font-light text-red-400">
                {uploadError[index]}
              </p>
            ) : null}
          </div>
        );
      })}

      <p className="flex items-center gap-2 text-xs font-light text-text-muted">
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        Los archivos se suben al bucket público <code>media</code> de Supabase Storage.
      </p>
    </div>
  );
}
