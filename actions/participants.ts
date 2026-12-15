'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

export async function listParticipants() {
  const auth = await requireStaff();
  if (!auth.ok) return { data: [] as any[], error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('participants')
      .select('*, events(title, date), profiles(full_name)')
      .order('created_at', { ascending: false });

    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function updateParticipantStatus(
  id: string,
  status: 'registered' | 'attended'
): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { error } = await auth.supabase.from('participants').update({ status }).eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/participants');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar la inscripción.' };
  }
}

export async function deleteParticipant(id: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { error } = await auth.supabase.from('participants').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/participants');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar la inscripción.' };
  }
}
