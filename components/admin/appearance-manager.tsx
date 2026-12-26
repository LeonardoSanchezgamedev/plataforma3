'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Crown,
  Film,
  GripVertical,
  Image as ImageIcon,
  Loader2,
  Moon,
  Palette,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteBackground,
  deletePopup,
  getBackgrounds,
  getPopups,
  getSiteSettings,
  reorderBackgrounds,
  updateSiteSettings,
  upsertBackground,
  upsertPopup,
  type DefaultTheme,
  type PopupPosition,
} from '@/actions/appearance';
import {
  AdminHeader,
  ErrorBanner,
  SuccessBanner,
  inputClass,
  labelClass,
} from '@/components/admin/ui';
import { uploadMedia } from '@/lib/supabase/upload';

type TabId = 'backgrounds' | 'popups' | 'theme';

interface BackgroundRow {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  active: boolean;
  created_at?: string | null;
}

interface PopupRow {
  id: string;
  title: string | null;
  image_url: string;
  link_url: string | null;
  position: PopupPosition;
  aspect_ratio: 'square' | 'video' | null;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

const TABS: Array<{ id: TabId; label: string; icon: typeof ImageIcon }> = [
  { id: 'backgrounds', label: 'Fondos de la home', icon: ImageIcon },
  { id: 'popups', label: 'Popups', icon: Bell },
  { id: 'theme', label: 'Tema por defecto', icon: Palette },
];

const POSITION_LABELS: Record<PopupPosition, string> = {
  'bottom-right': 'Abajo a la derecha',
  'bottom-left': 'Abajo a la izquierda',
  'bottom-center': 'Abajo al centro',
  center: 'Centro',
};

const RATIO_LABELS: Record<'4:5' | 'square' | 'video', string> = {
  '4:5': 'Vertical 4:5 (por defecto)',
  square: 'Cuadrado 1:1',
  video: 'Vídeo 16:9',
};

const fileInputClass =
  'block w-full text-xs text-text-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-bold file:text-text-primary hover:file:bg-white/15';

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function countActiveBackgrounds(rows: BackgroundRow[]): number {
  return rows.filter((row) => row.active).length;
}

export function AppearanceManager() {
  const [tab, setTab] = useState<TabId>('backgrounds');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [backgrounds, setBackgrounds] = useState<BackgroundRow[]>([]);
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [bgAlt, setBgAlt] = useState('');
  const [bgUploading, setBgUploading] = useState(false);
  const [bgBusyId, setBgBusyId] = useState<string | null>(null);
  const [bgDragIndex, setBgDragIndex] = useState<number | null>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const [popups, setPopups] = useState<PopupRow[]>([]);
  const [popupEditingId, setPopupEditingId] = useState<string | null>(null);
  const [popupTitle, setPopupTitle] = useState('');
  const [popupImageUrl, setPopupImageUrl] = useState('');
  const [popupLink, setPopupLink] = useState('');
  const [popupPosition, setPopupPosition] = useState<PopupPosition>('bottom-right');
  const [popupRatio, setPopupRatio] = useState<'4:5' | 'square' | 'video'>('4:5');
  const [popupActive, setPopupActive] = useState(true);
  const [popupStarts, setPopupStarts] = useState('');
  const [popupEnds, setPopupEnds] = useState('');
  const [popupUploading, setPopupUploading] = useState(false);
  const [popupSaving, setPopupSaving] = useState(false);
  const [popupBusyId, setPopupBusyId] = useState<string | null>(null);

  const [defaultTheme, setDefaultTheme] = useState<DefaultTheme>('dark');
  const [savedTheme, setSavedTheme] = useState<DefaultTheme>('dark');
  const [themeSaving, setThemeSaving] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    const [bgResult, popupResult, settingsResult] = await Promise.all([
      getBackgrounds(),
      getPopups(),
      getSiteSettings(),
    ]);

    let firstError = '';
    if ('error' in bgResult) firstError = firstError || bgResult.error;
    else {
      const rows = bgResult.data as BackgroundRow[];
      setBackgrounds(rows);
      setAltDrafts(
        Object.fromEntries(rows.map((row) => [row.id, row.alt_text ?? '']))
      );
    }

    if ('error' in popupResult) firstError = firstError || popupResult.error;
    else setPopups(popupResult.data as PopupRow[]);

    if ('error' in settingsResult) firstError = firstError || settingsResult.error;
    else {
      setDefaultTheme(settingsResult.data.default_theme);
      setSavedTheme(settingsResult.data.default_theme);
    }

    if (firstError) setError(firstError);
    setLoading(false);
  }

  function changeTab(next: TabId) {
    setTab(next);
    setError('');
    setSuccess('');
  }

  /* --------------------------- Fondos --------------------------- */

  async function refreshBackgrounds() {
    const result = await getBackgrounds();
    if ('error' in result) {
      setError(result.error);
      return;
    }
    const rows = result.data as BackgroundRow[];
    setBackgrounds(rows);
    setAltDrafts(Object.fromEntries(rows.map((row) => [row.id, row.alt_text ?? ''])));
  }

  async function handleAddBackground(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!bgFile) {
      setError('Selecciona una imagen para el fondo.');
      return;
    }
    if (!bgAlt.trim()) {
      setError('Escribe un texto alternativo para el fondo (accesibilidad).');
      return;
    }

    const atLimit = countActiveBackgrounds(backgrounds) >= 3;
    setBgUploading(true);
    const upload = await uploadMedia(bgFile, 'backgrounds', 'image');
    if ('error' in upload) {
      setBgUploading(false);
      setError(upload.error);
      return;
    }

    const result = await upsertBackground({
      image_url: upload.data.url,
      alt_text: bgAlt.trim(),
      active: !atLimit,
    });
    setBgUploading(false);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setBgFile(null);
    setBgAlt('');
    if (bgFileRef.current) bgFileRef.current.value = '';
    setSuccess(
      atLimit
        ? 'Fondo subido como inactivo: ya hay 3 fondos activos. Actívalo cuando desactives otro.'
        : 'Fondo subido y activado.'
    );
    await refreshBackgrounds();
  }

  async function handleToggleBackground(bg: BackgroundRow) {
    setError('');
    setSuccess('');
    setBgBusyId(bg.id);
    const result = await upsertBackground({
      id: bg.id,
      image_url: bg.image_url,
      alt_text: bg.alt_text ?? '',
      active: !bg.active,
    });
    setBgBusyId(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setSuccess(bg.active ? 'Fondo desactivado.' : 'Fondo activado.');
    await refreshBackgrounds();
  }

  async function handleSaveAlt(bg: BackgroundRow) {
    setError('');
    setSuccess('');
    setBgBusyId(bg.id);
    const result = await upsertBackground({
      id: bg.id,
      image_url: bg.image_url,
      alt_text: altDrafts[bg.id] ?? '',
      active: bg.active,
    });
    setBgBusyId(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setSuccess('Texto alternativo actualizado.');
    await refreshBackgrounds();
  }

  async function handleDeleteBackground(bg: BackgroundRow) {
    if (!confirm('¿Eliminar este fondo de la home?')) return;
    setError('');
    setSuccess('');
    setBgBusyId(bg.id);
    const result = await deleteBackground(bg.id);
    setBgBusyId(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setSuccess('Fondo eliminado.');
    await refreshBackgrounds();
  }

  async function applyBackgroundOrder(next: BackgroundRow[]) {
    setBackgrounds(next);
    const result = await reorderBackgrounds(next.map((row) => row.id));
    if ('error' in result) {
      setError(result.error);
      await refreshBackgrounds();
      return;
    }
    setSuccess('Orden de los fondos actualizado.');
  }

  function handleMoveBackground(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= backgrounds.length) return;
    setError('');
    setSuccess('');
    const next = backgrounds.slice();
    [next[index], next[target]] = [next[target], next[index]];
    applyBackgroundOrder(next);
  }

  function handleDropBackground(targetIndex: number, event: React.DragEvent) {
    event.preventDefault();
    const from = bgDragIndex ?? Number(event.dataTransfer.getData('text/plain'));
    setBgDragIndex(null);
    if (!Number.isInteger(from) || from < 0 || from >= backgrounds.length || from === targetIndex) {
      return;
    }
    setError('');
    setSuccess('');
    const next = backgrounds.slice();
    const [moved] = next.splice(from, 1);
    next.splice(targetIndex, 0, moved);
    applyBackgroundOrder(next);
  }

  /* --------------------------- Popups --------------------------- */

  async function refreshPopups() {
    const result = await getPopups();
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setPopups(result.data as PopupRow[]);
  }

  function resetPopupForm() {
    setPopupEditingId(null);
    setPopupTitle('');
    setPopupImageUrl('');
    setPopupLink('');
    setPopupPosition('bottom-right');
    setPopupRatio('4:5');
    setPopupActive(true);
    setPopupStarts('');
    setPopupEnds('');
  }

  function startEditPopup(popup: PopupRow) {
    setError('');
    setSuccess('');
    setPopupEditingId(popup.id);
    setPopupTitle(popup.title ?? '');
    setPopupImageUrl(popup.image_url);
    setPopupLink(popup.link_url ?? '');
    setPopupPosition(popup.position ?? 'bottom-right');
    setPopupRatio(popup.aspect_ratio ?? '4:5');
    setPopupActive(popup.active);
    setPopupStarts(toLocalInput(popup.starts_at));
    setPopupEnds(toLocalInput(popup.ends_at));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handlePopupFile(file: File | null) {
    if (!file) return;
    setError('');
    setPopupUploading(true);
    const upload = await uploadMedia(file, 'popups', 'popup');
    setPopupUploading(false);
    if ('error' in upload) {
      setError(upload.error);
      return;
    }
    setPopupImageUrl(upload.data.url);
  }

  async function handleSubmitPopup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!popupImageUrl) {
      setError('Sube una imagen o GIF para el popup.');
      return;
    }

    const starts = fromLocalInput(popupStarts);
    const ends = fromLocalInput(popupEnds);
    if (popupStarts && !starts) {
      setError('La fecha de inicio no es válida.');
      return;
    }
    if (popupEnds && !ends) {
      setError('La fecha de fin no es válida.');
      return;
    }

    // Comprobación previa en cliente (la misma regla se valida en el servidor):
    // evita guardar y dejar archivos huérfanos si ya hay 2 popups activos.
    const otherActives = popups.filter(
      (popup) => popup.active && popup.id !== popupEditingId
    ).length;
    if (popupActive && otherActives >= 2) {
      setError(
        'Ya hay 2 popups activos (máximo permitido). Desactiva uno antes de activar otro.'
      );
      return;
    }

    setPopupSaving(true);
    const wasEditing = Boolean(popupEditingId);
    const result = await upsertPopup({
      id: popupEditingId,
      title: popupTitle,
      image_url: popupImageUrl,
      link_url: popupLink,
      position: popupPosition,
      aspect_ratio: popupRatio === '4:5' ? null : popupRatio,
      active: popupActive,
      starts_at: starts,
      ends_at: ends,
    });
    setPopupSaving(false);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    resetPopupForm();
    setSuccess(
      wasEditing
        ? 'Popup actualizado. Si está activo y dentro de fechas, aparecerá en la home.'
        : popupActive
          ? 'Popup creado y activado. Si ya hay 2 activos, revisa cuáles quieres mostrar.'
          : 'Popup creado como inactivo.'
    );
    await refreshPopups();
  }

  async function handleTogglePopup(popup: PopupRow) {
    setError('');
    setSuccess('');
    setPopupBusyId(popup.id);
    const result = await upsertPopup({
      id: popup.id,
      title: popup.title,
      image_url: popup.image_url,
      link_url: popup.link_url,
      position: popup.position,
      aspect_ratio: popup.aspect_ratio,
      active: !popup.active,
      starts_at: popup.starts_at,
      ends_at: popup.ends_at,
    });
    setPopupBusyId(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setSuccess(popup.active ? 'Popup desactivado.' : 'Popup activado.');
    await refreshPopups();
  }

  async function handleDeletePopup(popup: PopupRow) {
    if (!confirm('¿Eliminar este popup?')) return;
    setError('');
    setSuccess('');
    setPopupBusyId(popup.id);
    const result = await deletePopup(popup.id);
    setPopupBusyId(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    if (popupEditingId === popup.id) resetPopupForm();
    setSuccess('Popup eliminado.');
    await refreshPopups();
  }

  /* --------------------------- Tema ----------------------------- */

  async function handleSaveTheme() {
    setError('');
    setSuccess('');
    setThemeSaving(true);
    const result = await updateSiteSettings({ default_theme: defaultTheme });
    setThemeSaving(false);

    if ('error' in result) {
      setError(result.error);
      return;
    }
    setSavedTheme(result.data.default_theme);
    setSuccess('Tema por defecto guardado. Se aplicará a quien no tenga preferencia guardada.');
  }

  /* --------------------------- Render --------------------------- */

  const activeBackgrounds = countActiveBackgrounds(backgrounds);
  const activePopups = popups.filter((popup) => popup.active).length;

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Apariencia"
        description="Personaliza los fondos animados de la home, los popups flotantes y el tema por defecto de la web."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div
        role="tablist"
        aria-label="Secciones de apariencia"
        className="glass-panel flex flex-wrap gap-2 rounded-2xl p-2"
      >
        {TABS.map((item) => {
          const Icon = item.icon;
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => changeTab(item.id)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                event.preventDefault();
                const currentIndex = TABS.findIndex((t) => t.id === tab);
                const nextIndex =
                  event.key === 'ArrowRight'
                    ? (currentIndex + 1) % TABS.length
                    : (currentIndex - 1 + TABS.length) % TABS.length;
                const nextTab = TABS[nextIndex];
                changeTab(nextTab.id);
                document.getElementById(`tab-${nextTab.id}`)?.focus();
              }}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                selected
                  ? 'bg-[var(--accent)]/15 text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                  : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-text-secondary font-light">
          Cargando apariencia...
        </div>
      ) : null}

      {/* ----------------------- FONDOS ----------------------- */}
      {!loading && tab === 'backgrounds' ? (
        <div
          role="tabpanel"
          id="panel-backgrounds"
          aria-labelledby="tab-backgrounds"
          className="space-y-6"
        >
          <div
            className={`rounded-2xl border p-4 text-sm font-light ${
              activeBackgrounds >= 3
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                : 'border-white/10 bg-white/5 text-text-secondary'
            }`}
          >
            <strong className="font-bold text-text-primary">
              {activeBackgrounds} de 3 fondos activos.
            </strong>{' '}
            La home muestra hasta 3 fondos activos, en el orden de la lista (los inactivos no se
            ven). No se puede activar un cuarto fondo: desactiva uno primero.
          </div>

          <form onSubmit={handleAddBackground} className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Añadir fondo</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="bg-file">
                  Imagen (JPG, PNG, WebP, AVIF · máx. 5 MB)
                </label>
                <input
                  ref={bgFileRef}
                  id="bg-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className={`${fileInputClass} mt-1.5`}
                  onChange={(event) => setBgFile(event.target.files?.[0] ?? null)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="bg-alt">
                  Texto alternativo (accesibilidad)
                </label>
                <input
                  id="bg-alt"
                  className={`${inputClass} mt-1.5`}
                  value={bgAlt}
                  onChange={(event) => setBgAlt(event.target.value)}
                  placeholder="Ej.: Estudiantes compitiendo con drones"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={bgUploading}
              className="btn-accent rounded-xl inline-flex items-center gap-2 px-6 py-3 text-sm disabled:opacity-60"
            >
              {bgUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {bgUploading
                ? 'Subiendo...'
                : activeBackgrounds >= 3
                  ? 'Subir como inactivo'
                  : 'Subir y activar fondo'}
            </button>
          </form>

          <div className="space-y-3">
            {backgrounds.length === 0 ? (
              <div className="glass-panel rounded-3xl p-10 text-center text-sm font-light text-text-secondary">
                Todavía no hay fondos. Sube el primero para que aparezca en la home.
              </div>
            ) : null}

            {backgrounds.map((bg, index) => (
              <div
                key={bg.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('text/plain', String(index));
                  setBgDragIndex(index);
                }}
                onDragEnd={() => setBgDragIndex(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDropBackground(index, event)}
                className={`glass-panel flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center ${
                  bg.active ? '' : 'opacity-70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="cursor-grab rounded-lg p-1.5 text-text-muted hover:bg-white/5 active:cursor-grabbing"
                    title="Arrastra para reordenar"
                    aria-hidden="true"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-text-primary">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bg.image_url}
                    alt={bg.alt_text ?? ''}
                    className="h-20 w-32 shrink-0 rounded-xl border border-white/10 object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        bg.active
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-white/10 text-text-muted'
                      }`}
                    >
                      {bg.active ? 'Activo' : 'Inactivo'}
                    </span>
                    <span className="truncate text-xs text-text-muted">{bg.image_url}</span>
                  </div>
                  <label className="sr-only" htmlFor={`bg-alt-${bg.id}`}>
                    Texto alternativo del fondo {index + 1}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      id={`bg-alt-${bg.id}`}
                      className={`${inputClass} flex-1 min-w-[200px]`}
                      value={altDrafts[bg.id] ?? ''}
                      onChange={(event) =>
                        setAltDrafts((prev) => ({ ...prev, [bg.id]: event.target.value }))
                      }
                      placeholder="Texto alternativo"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveAlt(bg)}
                      disabled={bgBusyId === bg.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-text-primary hover:bg-white/10 disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" /> Guardar alt
                    </button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveBackground(index, -1)}
                    disabled={index === 0}
                    aria-label={`Subir fondo ${index + 1}`}
                    className="rounded-lg border border-white/10 p-2.5 text-text-secondary hover:bg-white/10 hover:text-text-primary disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveBackground(index, 1)}
                    disabled={index === backgrounds.length - 1}
                    aria-label={`Bajar fondo ${index + 1}`}
                    className="rounded-lg border border-white/10 p-2.5 text-text-secondary hover:bg-white/10 hover:text-text-primary disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleBackground(bg)}
                    disabled={bgBusyId === bg.id}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-text-primary hover:bg-white/10 disabled:opacity-50"
                  >
                    {bg.active ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBackground(bg)}
                    disabled={bgBusyId === bg.id}
                    aria-label={`Eliminar fondo ${index + 1}`}
                    className="rounded-lg p-2.5 text-text-muted hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* ----------------------- POPUPS ----------------------- */}
      {!loading && tab === 'popups' ? (
        <div
          role="tabpanel"
          id="panel-popups"
          aria-labelledby="tab-popups"
          className="space-y-6"
        >
          <div
            className={`rounded-2xl border p-4 text-sm font-light ${
              activePopups >= 2
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                : 'border-white/10 bg-white/5 text-text-secondary'
            }`}
          >
            <strong className="font-bold text-text-primary">
              {activePopups} de 2 popups activos.
            </strong>{' '}
            La web muestra como máximo los 2 popups activos más recientes dentro de sus fechas.
            Aparecen a los 1,5 s y se recuerdan en el navegador tras cerrarlos.
          </div>

          <form onSubmit={handleSubmitPopup} className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-text-primary">
                {popupEditingId ? 'Editar popup' : 'Nuevo popup'}
              </h2>
              {popupEditingId ? (
                <button
                  type="button"
                  onClick={resetPopupForm}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-text-secondary hover:bg-white/10 hover:text-text-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" /> Cancelar edición
                </button>
              ) : null}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="popup-title">
                  Título (opcional, accesibilidad)
                </label>
                <input
                  id="popup-title"
                  className={`${inputClass} mt-1.5`}
                  value={popupTitle}
                  onChange={(event) => setPopupTitle(event.target.value)}
                  placeholder="Ej.: Inscripciones abiertas al torneo"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="popup-link">
                  Enlace al hacer clic (opcional)
                </label>
                <input
                  id="popup-link"
                  className={`${inputClass} mt-1.5`}
                  value={popupLink}
                  onChange={(event) => setPopupLink(event.target.value)}
                  placeholder="https://... o /contacto"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="popup-file">
                  Imagen o GIF (máx. 5 MB)
                </label>
                <div className="mt-1.5 flex flex-col gap-3 md:flex-row md:items-start">
                  <div className="flex-1 space-y-2">
                    <input
                      id="popup-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/gif,.gif"
                      className={fileInputClass}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        handlePopupFile(file);
                      }}
                    />
                    <div className="flex items-center gap-2">
                      <input
                        className={`${inputClass} flex-1`}
                        value={popupImageUrl}
                        onChange={(event) => setPopupImageUrl(event.target.value)}
                        placeholder="URL de la imagen o GIF (se rellena al subir)"
                        aria-label="URL de la imagen o GIF del popup"
                      />
                      {popupUploading ? (
                        <Loader2
                          className="h-5 w-5 shrink-0 animate-spin text-[var(--accent)]"
                          aria-label="Subiendo archivo"
                        />
                      ) : null}
                    </div>
                    <p className="flex items-center gap-1.5 text-xs font-light text-text-muted">
                      <Film className="h-3.5 w-3.5" aria-hidden="true" />
                      Si subes un .gif se reproduce automáticamente. El resto se optimiza con
                      next/image.
                    </p>
                  </div>
                  {popupImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={popupImageUrl}
                      alt="Vista previa del popup"
                      className="h-32 w-28 rounded-xl border border-white/10 object-cover"
                    />
                  ) : null}
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="popup-position">
                  Posición
                </label>
                <select
                  id="popup-position"
                  className={`${inputClass} mt-1.5`}
                  value={popupPosition}
                  onChange={(event) => setPopupPosition(event.target.value as PopupPosition)}
                >
                  {(Object.keys(POSITION_LABELS) as PopupPosition[]).map((position) => (
                    <option key={position} value={position}>
                      {POSITION_LABELS[position]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="popup-ratio">
                  Proporción
                </label>
                <select
                  id="popup-ratio"
                  className={`${inputClass} mt-1.5`}
                  value={popupRatio}
                  onChange={(event) =>
                    setPopupRatio(event.target.value as '4:5' | 'square' | 'video')
                  }
                >
                  {(Object.keys(RATIO_LABELS) as Array<'4:5' | 'square' | 'video'>).map(
                    (ratio) => (
                      <option key={ratio} value={ratio}>
                        {RATIO_LABELS[ratio]}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="popup-starts">
                  Inicio (opcional)
                </label>
                <input
                  id="popup-starts"
                  type="datetime-local"
                  className={`${inputClass} mt-1.5`}
                  value={popupStarts}
                  onChange={(event) => setPopupStarts(event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="popup-ends">
                  Fin (opcional)
                </label>
                <input
                  id="popup-ends"
                  type="datetime-local"
                  className={`${inputClass} mt-1.5`}
                  value={popupEnds}
                  onChange={(event) => setPopupEnds(event.target.value)}
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-bold text-text-primary">
              <input
                type="checkbox"
                checked={popupActive}
                onChange={(event) => setPopupActive(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Activo (visible en la web dentro de las fechas indicadas)
            </label>

            <button
              type="submit"
              disabled={popupSaving || popupUploading}
              className="btn-accent rounded-xl inline-flex items-center gap-2 px-6 py-3 text-sm disabled:opacity-60"
            >
              {popupSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : popupEditingId ? (
                <Save className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {popupSaving
                ? 'Guardando...'
                : popupEditingId
                  ? 'Guardar cambios'
                  : 'Crear popup'}
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {popups.length === 0 ? (
              <div className="glass-panel rounded-3xl p-10 text-center text-sm font-light text-text-secondary md:col-span-2">
                Todavía no hay popups configurados.
              </div>
            ) : null}

            {popups.map((popup) => (
              <div
                key={popup.id}
                className={`glass-panel flex gap-4 rounded-2xl p-4 ${popup.active ? '' : 'opacity-70'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={popup.image_url}
                  alt={popup.title ?? 'Popup'}
                  className="h-28 w-24 shrink-0 rounded-xl border border-white/10 object-cover"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        popup.active
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-white/10 text-text-muted'
                      }`}
                    >
                      {popup.active ? 'Activo' : 'Inactivo'}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                      {POSITION_LABELS[popup.position] ?? popup.position}
                    </span>
                  </div>
                  <p className="truncate text-sm font-bold text-text-primary">
                    {popup.title || 'Sin título'}
                  </p>
                  <p className="line-clamp-2 break-all text-xs font-light text-text-muted">
                    {popup.link_url || 'Sin enlace'}
                  </p>
                  <p className="text-xs font-light text-text-secondary">
                    {formatDateTime(popup.starts_at)} → {formatDateTime(popup.ends_at)}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startEditPopup(popup)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-text-primary hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePopup(popup)}
                      disabled={popupBusyId === popup.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-text-primary hover:bg-white/10 disabled:opacity-50"
                    >
                      {popup.active ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePopup(popup)}
                      disabled={popupBusyId === popup.id}
                      aria-label={`Eliminar popup ${popup.title ?? ''}`}
                      className="inline-flex items-center gap-1.5 rounded-lg p-1.5 text-text-muted hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* ----------------------- TEMA ----------------------- */}
      {!loading && tab === 'theme' ? (
        <div role="tabpanel" id="panel-theme" aria-labelledby="tab-theme" className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-text-primary">Tema por defecto del sitio</h2>
              <p className="mt-1 text-sm font-light text-text-secondary">
                Se aplica a los visitantes sin preferencia guardada y a usuarios cuya cuenta no
                tenga un tema elegido. Cada persona puede cambiarlo con el botón de tema de la
                barra de navegación o desde “Mi cuenta”.
              </p>
            </div>

            <fieldset className="grid gap-4 md:grid-cols-2">
              <legend className="sr-only">Elige el tema por defecto</legend>

              <label
                className={`flex cursor-pointer flex-col gap-3 rounded-2xl border p-5 transition-all ${
                  defaultTheme === 'dark'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/5'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-text-primary">
                    <Moon className="h-5 w-5 text-accent-drones" aria-hidden="true" /> Oscuro
                    (original)
                  </span>
                  <input
                    type="radio"
                    name="default-theme"
                    value="dark"
                    checked={defaultTheme === 'dark'}
                    onChange={() => setDefaultTheme('dark')}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </span>
                <span className="flex gap-2" aria-hidden="true">
                  <span className="h-8 flex-1 rounded-lg border border-white/10 bg-[#0a0a0a]" />
                  <span className="h-8 flex-1 rounded-lg border border-white/10 bg-[#111111]" />
                  <span className="h-8 w-8 rounded-lg bg-[#22d3ee]" />
                </span>
                <span className="text-xs font-light text-text-secondary">
                  Fondo casi negro (#0a0a0a) con acento cian (#22d3ee). La paleta de siempre.
                </span>
              </label>

              <label
                className={`flex cursor-pointer flex-col gap-3 rounded-2xl border p-5 transition-all ${
                  defaultTheme === 'navy'
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/5'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-text-primary">
                    <Crown className="h-5 w-5" style={{ color: '#FFD700' }} aria-hidden="true" />{' '}
                    Azul marino y dorado
                  </span>
                  <input
                    type="radio"
                    name="default-theme"
                    value="navy"
                    checked={defaultTheme === 'navy'}
                    onChange={() => setDefaultTheme('navy')}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </span>
                <span className="flex gap-2" aria-hidden="true">
                  <span className="h-8 flex-1 rounded-lg border border-white/10 bg-[#000080]" />
                  <span className="h-8 flex-1 rounded-lg border border-white/10 bg-[#00006b]" />
                  <span className="h-8 w-8 rounded-lg bg-[#FFD700]" />
                </span>
                <span className="text-xs font-light text-text-secondary">
                  Fondo azul marino (#000080) con texto claro y acento dorado (#FFD700), contraste
                  WCAG AA.
                </span>
              </label>
            </fieldset>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSaveTheme}
                disabled={themeSaving}
                className="btn-accent rounded-xl inline-flex items-center gap-2 px-6 py-3 text-sm disabled:opacity-60"
              >
                {themeSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : savedTheme === defaultTheme ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                {themeSaving ? 'Guardando...' : 'Guardar tema por defecto'}
              </button>
              <span className="text-xs font-light text-text-muted">
                Tema guardado actualmente:{' '}
                <strong className="font-bold text-text-primary">
                  {savedTheme === 'navy' ? 'Azul marino y dorado' : 'Oscuro (original)'}
                </strong>
              </span>
            </div>
          </div>

          <p className="flex items-start gap-2 text-xs font-light text-text-muted">
            <Upload className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Los fondos y popups se guardan en el bucket público <code>media</code> de Supabase
            Storage. Si ves un error de bucket o de tabla, ejecuta la migración
            998_visual_blocks_theme_banners.sql en el SQL Editor de Supabase.
          </p>
        </div>
      ) : null}
    </div>
  );
}
