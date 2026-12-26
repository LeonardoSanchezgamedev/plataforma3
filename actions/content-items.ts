'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';
import {
  blocksToMarkdown,
  normalizeBlocks,
  validateBlocks,
  type ContentBlock,
} from '@/lib/content-blocks';

type ActionResult = { success: true } | { error: string };

export interface UpsertContentInput {
  id?: string | null;
  title: string;
  slug?: string | null;
  area_id?: string | null;
  status?: 'draft' | 'published';
  content?: string | null;
  blocks?: ContentBlock[];
}

export type UpsertContentResult =
  | { data: { id: string; slug: string } }
  | { error: string };

/**
 * Crea o actualiza un artículo de la biblioteca guardando a la vez
 * los bloques visuales (`blocks`, JSONB) y el texto legacy (`content`).
 */
export async function upsertContentItem(
  input: UpsertContentInput
): Promise<UpsertContentResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const title = String(input.title ?? '').trim();
    if (!title) return { error: 'El título es obligatorio.' };

    const rawBlocks = input.blocks ?? [];
    const blocks = normalizeBlocks(rawBlocks);
    if (rawBlocks.length > 0 && blocks.length === 0) {
      return { error: 'Añade al menos un bloque válido o usa el modo de texto plano.' };
    }
    const blocksError = validateBlocks(blocks);
    if (blocksError) return { error: blocksError };

    const legacyContent = String(input.content ?? '').trim();
    const content =
      legacyContent || (blocks.length > 0 ? blocksToMarkdown(blocks) : '') || null;

    const desiredSlug = slugify(String(input.slug ?? '').trim() || title);
    if (!desiredSlug) return { error: 'El slug no es válido.' };

    const areaId = input.area_id ? String(input.area_id) : null;
    const status: 'draft' | 'published' =
      input.status === 'published' ? 'published' : 'draft';

    const id = input.id ? String(input.id) : null;

    if (id) {
      // Si no se envía slug en edición, conservamos el actual.
      const trimmedSlug = String(input.slug ?? '').trim();
      const updatePayload: Record<string, unknown> = {
        title,
        area_id: areaId,
        status,
        content,
        blocks,
      };
      if (trimmedSlug) updatePayload.slug = desiredSlug;

      const { data, error } = await auth.supabase
        .from('content_items')
        .update(updatePayload)
        .eq('id', id)
        .select('id, slug')
        .single();

      if (error) return { error: translateDbError(error.message) };

      revalidatePath('/');
      revalidatePath('/admin/content');
      revalidatePath('/biblioteca');
      revalidatePath(`/biblioteca/${(data as any)?.slug ?? desiredSlug}`);
      return {
        data: {
          id: String((data as any)?.id ?? id),
          slug: String((data as any)?.slug ?? desiredSlug),
        },
      };
    }

    const { data, error } = await auth.supabase
      .from('content_items')
      .insert({
        title,
        slug: desiredSlug,
        area_id: areaId,
        status,
        content,
        blocks,
        author_id: auth.user.id,
      })
      .select('id, slug')
      .single();

    if (error) return { error: translateDbError(error.message) };

    revalidatePath('/');
    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    revalidatePath(`/biblioteca/${(data as any)?.slug ?? desiredSlug}`);
    return {
      data: {
        id: String((data as any)?.id ?? ''),
        slug: String((data as any)?.slug ?? desiredSlug),
      },
    };
  } catch {
    return { error: 'No se pudo guardar el contenido.' };
  }
}

function translateDbError(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes('duplicate key') || msg.includes('unique constraint')) {
    return 'Ya existe un contenido con ese slug. Elige otro slug.';
  }
  if (msg.includes('blocks') && (msg.includes('column') || msg.includes('schema cache'))) {
    return 'Falta la columna blocks en content_items. Ejecuta la migración 998_visual_blocks_theme_banners.sql.';
  }
  return message;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function setContentStatus(
  id: string,
  status: 'draft' | 'published'
): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('content_items')
      .update({ status })
      .eq('id', id)
      .select('slug')
      .maybeSingle();
    if (error) return { error: error.message };

    revalidatePath('/');
    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    if (data?.slug) revalidatePath(`/biblioteca/${data.slug}`);
    return { success: true };
  } catch {
    return { error: 'No se pudo cambiar el estado del contenido.' };
  }
}

export async function getContentItems() {
  const auth = await requireStaff();
  if (!auth.ok) return { data: [] as any[], error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('content_items')
      .select('*, areas(name, color_accent), profiles(full_name)')
      .order('created_at', { ascending: false });

    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function createContentItem(formData: FormData): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  const title = String(formData.get('title') ?? '').trim();
  const slug = slugify(String(formData.get('slug') ?? '').trim() || title);

  if (!title || !slug) return { error: 'El título es obligatorio.' };

  try {
    const { error } = await auth.supabase.from('content_items').insert({
      title,
      slug,
      content: String(formData.get('content') ?? '') || null,
      area_id: String(formData.get('area_id') ?? '') || null,
      status: (String(formData.get('status') ?? 'draft') as 'draft' | 'published') || 'draft',
      author_id: auth.user.id,
    });

    if (error) return { error: translateDbError(error.message) };

    revalidatePath('/');
    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo crear el contenido.' };
  }
}

export async function updateContentItem(id: string, formData: FormData): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('content_items')
      .update({
        title: String(formData.get('title') ?? ''),
        slug: String(formData.get('slug') ?? ''),
        content: String(formData.get('content') ?? '') || null,
        area_id: String(formData.get('area_id') ?? '') || null,
        status: String(formData.get('status') ?? 'draft') as 'draft' | 'published',
      })
      .eq('id', id)
      .select('slug')
      .maybeSingle();

    if (error) return { error: translateDbError(error.message) };

    revalidatePath('/');
    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    if (data?.slug) revalidatePath(`/biblioteca/${data.slug}`);
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar el contenido.' };
  }
}

export async function deleteContentItem(id: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { error } = await auth.supabase.from('content_items').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/');
    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el contenido.' };
  }
}
