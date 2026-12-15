'use server';

import { revalidatePath } from 'next/cache';
import { DB_NOT_CONFIGURED, getActionClient } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

export async function getEvents() {
  const supabase = await getActionClient();
  if (!supabase) return { data: [] as any[], error: null };

  try {
    const { data, error } = await supabase
      .from('events')
      .select('*, areas(name, color_accent)')
      .order('date', { ascending: true });

    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  const title = String(formData.get('title') ?? '').trim();
  if (!title) return { error: 'El título es obligatorio.' };

  try {
    const { error } = await supabase.from('events').insert({
      title,
      description: String(formData.get('description') ?? '') || null,
      date: String(formData.get('date') ?? '') || null,
      location: String(formData.get('location') ?? '') || null,
      area_id: String(formData.get('area_id') ?? '') || null,
    });

    if (error) return { error: error.message };

    revalidatePath('/admin/events');
    revalidatePath('/');
    return { success: true };
  } catch {
    return { error: 'No se pudo crear el evento.' };
  }
}

export async function updateEvent(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase
      .from('events')
      .update({
        title: String(formData.get('title') ?? ''),
        description: String(formData.get('description') ?? '') || null,
        date: String(formData.get('date') ?? '') || null,
        location: String(formData.get('location') ?? '') || null,
        area_id: String(formData.get('area_id') ?? '') || null,
      })
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/admin/events');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar el evento.' };
  }
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/events');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el evento.' };
  }
}
