'use server';

import { revalidatePath } from 'next/cache';
import {
  DB_NOT_CONFIGURED,
  getActionClient,
  requireStaff,
} from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listAreas() {
  const supabase = await getActionClient();
  if (!supabase) return { data: [] as any[], error: null };

  try {
    const { data, error } = await supabase.from('areas').select('*').order('name');
    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function createArea(formData: FormData): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'El nombre del área es obligatorio.' };

  const slugInput = String(formData.get('slug') ?? '').trim();
  const slug = slugify(slugInput || name);

  if (!slug) return { error: 'No se pudo generar un slug válido.' };

  try {
    const { error } = await auth.supabase.from('areas').insert({
      name,
      slug,
      description: String(formData.get('description') ?? '') || null,
      color_accent: String(formData.get('color_accent') ?? '') || '#22d3ee',
    });

    if (error) return { error: error.message };

    revalidatePath('/admin/areas');
    revalidatePath('/actividad');
    return { success: true };
  } catch {
    return { error: 'No se pudo crear el área.' };
  }
}

export async function updateArea(id: string, formData: FormData): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'El nombre del área es obligatorio.' };

  const slugInput = String(formData.get('slug') ?? '').trim();

  try {
    const { error } = await auth.supabase
      .from('areas')
      .update({
        name,
        slug: slugify(slugInput || name),
        description: String(formData.get('description') ?? '') || null,
        color_accent: String(formData.get('color_accent') ?? '') || '#22d3ee',
      })
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/admin/areas');
    revalidatePath('/actividad');
    revalidatePath('/cultura');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar el área.' };
  }
}

export async function deleteArea(id: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  if (auth.role !== 'admin') {
    return { error: 'Sólo un administrador puede eliminar áreas.' };
  }

  try {
    const { error } = await auth.supabase.from('areas').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/areas');
    revalidatePath('/actividad');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el área.' };
  }
}

export { DB_NOT_CONFIGURED };
