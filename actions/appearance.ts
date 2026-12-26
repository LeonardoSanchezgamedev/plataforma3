'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';
import { isValidMediaUrl } from '@/lib/content-blocks';

export type PopupPosition = 'bottom-right' | 'bottom-left' | 'bottom-center' | 'center';
export type PopupAspectRatio = 'square' | 'video' | null;
export type DefaultTheme = 'dark' | 'navy';

export interface BackgroundInput {
  id?: string | null;
  image_url: string;
  alt_text?: string;
  active?: boolean;
  display_order?: number;
}

export interface PopupInput {
  id?: string | null;
  title?: string | null;
  image_url: string;
  link_url?: string | null;
  position?: PopupPosition;
  aspect_ratio?: PopupAspectRatio;
  active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

const POSITIONS: PopupPosition[] = ['bottom-right', 'bottom-left', 'bottom-center', 'center'];

type Fail = { error: string };

function translateError(message: string): string {
  const msg = (message || '').toLowerCase();
  if (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('could not find the')
  ) {
    return 'Falta aplicar la migración 998_visual_blocks_theme_banners.sql en Supabase.';
  }
  if (msg.includes('permission denied') || msg.includes('row-level security')) {
    return 'Sin permisos en la base de datos. Ejecuta de nuevo la migración 998 para aplicar los GRANT y políticas RLS.';
  }
  return message || 'Error inesperado en la base de datos.';
}

function revalidateAppearance() {
  revalidatePath('/');
  revalidatePath('/admin/apariencia');
}

/* ------------------------------------------------------------------ */
/* Fondos de la home                                                   */
/* ------------------------------------------------------------------ */

export async function getBackgrounds(): Promise<{ data: any[] } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('homepage_backgrounds')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) return { error: translateError(error.message) };
    return { data: data ?? [] };
  } catch {
    return { error: 'No se pudieron cargar los fondos.' };
  }
}

export async function upsertBackground(
  input: BackgroundInput
): Promise<{ data: any } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const imageUrl = String(input.image_url ?? '').trim();
    if (!imageUrl || !isValidMediaUrl(imageUrl)) {
      return { error: 'El fondo necesita una imagen válida.' };
    }

    const altText = String(input.alt_text ?? '').trim();
    const active = input.active !== false;
    const id = input.id ? String(input.id) : null;

    if (active) {
      const { data: actives, error: countError } = await auth.supabase
        .from('homepage_backgrounds')
        .select('id')
        .eq('active', true);

      if (countError) return { error: translateError(countError.message) };

      const otherActives = (actives ?? []).filter((row: any) => row.id !== id);
      if (otherActives.length >= 3) {
        return {
          error:
            'Ya hay 3 fondos activos (máximo permitido). Desactiva uno antes de activar otro.',
        };
      }
    }

    let data: any;
    let error: any;

    if (id) {
      const { data: updated, error: updateError } = await auth.supabase
        .from('homepage_backgrounds')
        .update({ image_url: imageUrl, alt_text: altText, active })
        .eq('id', id)
        .select('*')
        .single();
      data = updated;
      error = updateError;
    } else {
      let displayOrder = input.display_order;
      if (typeof displayOrder !== 'number') {
        const { data: rows } = await auth.supabase
          .from('homepage_backgrounds')
          .select('display_order')
          .order('display_order', { ascending: false })
          .limit(1);
        displayOrder = ((rows?.[0]?.display_order as number | undefined) ?? 0) + 1;
      }

      const { data: inserted, error: insertError } = await auth.supabase
        .from('homepage_backgrounds')
        .insert({
          image_url: imageUrl,
          alt_text: altText,
          active,
          display_order: displayOrder,
        })
        .select('*')
        .single();
      data = inserted;
      error = insertError;
    }

    if (error) return { error: translateError(error.message) };

    revalidateAppearance();
    return { data };
  } catch {
    return { error: 'No se pudo guardar el fondo.' };
  }
}

export async function deleteBackground(id: string): Promise<{ data: { id: string } } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    if (!id) return { error: 'Fondo no válido.' };
    const { error } = await auth.supabase
      .from('homepage_backgrounds')
      .delete()
      .eq('id', id);

    if (error) return { error: translateError(error.message) };

    revalidateAppearance();
    return { data: { id } };
  } catch {
    return { error: 'No se pudo eliminar el fondo.' };
  }
}

export async function reorderBackgrounds(ids: string[]): Promise<{ data: string[] } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    if (!Array.isArray(ids) || ids.length === 0) {
      return { error: 'Orden de fondos no válido.' };
    }

    for (let index = 0; index < ids.length; index += 1) {
      const { error } = await auth.supabase
        .from('homepage_backgrounds')
        .update({ display_order: index + 1 })
        .eq('id', ids[index]);
      if (error) return { error: translateError(error.message) };
    }

    revalidateAppearance();
    return { data: ids };
  } catch {
    return { error: 'No se pudo reordenar los fondos.' };
  }
}

/* ------------------------------------------------------------------ */
/* Popups                                                              */
/* ------------------------------------------------------------------ */

export async function getPopups(): Promise<{ data: any[] } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('popup_banners')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return { error: translateError(error.message) };
    return { data: data ?? [] };
  } catch {
    return { error: 'No se pudieron cargar los popups.' };
  }
}

function sanitizeLinkUrl(value: unknown): { ok: true; url: string | null } | { ok: false } {
  const raw = String(value ?? '').trim();
  if (!raw) return { ok: true, url: null };
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return { ok: true, url: raw };
  return { ok: false };
}

export async function upsertPopup(input: PopupInput): Promise<{ data: any } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const imageUrl = String(input.image_url ?? '').trim();
    if (!imageUrl || !isValidMediaUrl(imageUrl)) {
      return { error: 'El popup necesita una imagen o GIF válido.' };
    }

    const title = String(input.title ?? '').trim() || null;

    const linkResult = sanitizeLinkUrl(input.link_url);
    if (!linkResult.ok) {
      return { error: 'El enlace debe empezar por http://, https:// o /.' };
    }

    const position: PopupPosition = POSITIONS.includes(input.position as PopupPosition)
      ? (input.position as PopupPosition)
      : 'bottom-right';

    const aspectRatio: PopupAspectRatio =
      input.aspect_ratio === 'square' || input.aspect_ratio === 'video'
        ? input.aspect_ratio
        : null;

    const active = input.active !== false;
    const id = input.id ? String(input.id) : null;

    const startsAt = input.starts_at ? String(input.starts_at) : null;
    const endsAt = input.ends_at ? String(input.ends_at) : null;

    if (startsAt && Number.isNaN(Date.parse(startsAt))) {
      return { error: 'La fecha de inicio no es válida.' };
    }
    if (endsAt && Number.isNaN(Date.parse(endsAt))) {
      return { error: 'La fecha de fin no es válida.' };
    }
    if (startsAt && endsAt && Date.parse(startsAt) >= Date.parse(endsAt)) {
      return { error: 'La fecha de fin debe ser posterior a la fecha de inicio.' };
    }

    if (active) {
      const { data: actives, error: countError } = await auth.supabase
        .from('popup_banners')
        .select('id')
        .eq('active', true);

      if (countError) return { error: translateError(countError.message) };

      const otherActives = (actives ?? []).filter((row: any) => row.id !== id);
      if (otherActives.length >= 2) {
        return {
          error: 'Ya hay 2 popups activos (máximo permitido). Desactiva uno antes de activar otro.',
        };
      }
    }

    const payload = {
      title,
      image_url: imageUrl,
      link_url: linkResult.url,
      position,
      aspect_ratio: aspectRatio,
      active,
      starts_at: startsAt,
      ends_at: endsAt,
    };

    let data: any;
    let error: any;

    if (id) {
      const { data: updated, error: updateError } = await auth.supabase
        .from('popup_banners')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      data = updated;
      error = updateError;
    } else {
      const { data: inserted, error: insertError } = await auth.supabase
        .from('popup_banners')
        .insert(payload)
        .select('*')
        .single();
      data = inserted;
      error = insertError;
    }

    if (error) return { error: translateError(error.message) };

    revalidateAppearance();
    return { data };
  } catch {
    return { error: 'No se pudo guardar el popup.' };
  }
}

export async function deletePopup(id: string): Promise<{ data: { id: string } } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    if (!id) return { error: 'Popup no válido.' };
    const { error } = await auth.supabase.from('popup_banners').delete().eq('id', id);
    if (error) return { error: translateError(error.message) };

    revalidateAppearance();
    return { data: { id } };
  } catch {
    return { error: 'No se pudo eliminar el popup.' };
  }
}

/* ------------------------------------------------------------------ */
/* Tema por defecto                                                    */
/* ------------------------------------------------------------------ */

export async function getSiteSettings(): Promise<
  { data: { id: number; default_theme: DefaultTheme } } | Fail
> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('site_settings')
      .select('id, default_theme')
      .eq('id', 1)
      .maybeSingle();

    if (error) return { error: translateError(error.message) };

    const theme: DefaultTheme = data?.default_theme === 'navy' ? 'navy' : 'dark';
    return { data: { id: 1, default_theme: theme } };
  } catch {
    return { error: 'No se pudo cargar la configuración del sitio.' };
  }
}

export async function updateSiteSettings(input: {
  default_theme: DefaultTheme;
}): Promise<{ data: { id: number; default_theme: DefaultTheme } } | Fail> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const theme: DefaultTheme = input.default_theme === 'navy' ? 'navy' : 'dark';

    const { data, error } = await auth.supabase
      .from('site_settings')
      .upsert({ id: 1, default_theme: theme }, { onConflict: 'id' })
      .select('id, default_theme')
      .single();

    if (error) return { error: translateError(error.message) };

    revalidatePath('/');
    revalidatePath('/admin/apariencia');
    return {
      data: {
        id: 1,
        default_theme: data?.default_theme === 'navy' ? 'navy' : 'dark',
      },
    };
  } catch {
    return { error: 'No se pudo guardar el tema por defecto.' };
  }
}
