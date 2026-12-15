'use server';

import { revalidatePath } from 'next/cache';
import { DB_NOT_CONFIGURED, getActionClient } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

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
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase.from('content_items').update({ status }).eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo cambiar el estado del contenido.' };
  }
}

export async function getContentItems() {
  const supabase = await getActionClient();
  if (!supabase) return { data: [] as any[], error: null };

  try {
    const { data, error } = await supabase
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
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  const title = String(formData.get('title') ?? '').trim();
  const slug = slugify(String(formData.get('slug') ?? '').trim() || title);

  if (!title || !slug) return { error: 'El título es obligatorio.' };

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from('content_items').insert({
      title,
      slug,
      content: String(formData.get('content') ?? '') || null,
      area_id: String(formData.get('area_id') ?? '') || null,
      status: (String(formData.get('status') ?? 'draft') as 'draft' | 'published') || 'draft',
      author_id: user?.id ?? null,
    });

    if (error) return { error: error.message };

    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo crear el contenido.' };
  }
}

export async function updateContentItem(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase
      .from('content_items')
      .update({
        title: String(formData.get('title') ?? ''),
        slug: String(formData.get('slug') ?? ''),
        content: String(formData.get('content') ?? '') || null,
        area_id: String(formData.get('area_id') ?? '') || null,
        status: String(formData.get('status') ?? 'draft') as 'draft' | 'published',
      })
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar el contenido.' };
  }
}

export async function deleteContentItem(id: string): Promise<ActionResult> {  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase.from('content_items').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/content');
    revalidatePath('/biblioteca');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el contenido.' };
  }
}
