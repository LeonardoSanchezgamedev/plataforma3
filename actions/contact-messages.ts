'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export async function listContactMessages() {
  const auth = await requireStaff();
  if (!auth.ok) return { data: [] as ContactMessageRow[], error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('contact_messages')
      .select('id, name, email, message, created_at')
      .order('created_at', { ascending: false });

    if (error) return { data: [] as ContactMessageRow[], error: error.message };
    return { data: (data ?? []) as ContactMessageRow[], error: null };
  } catch {
    return {
      data: [] as ContactMessageRow[],
      error: 'No se pudo conectar con la base de datos. ¿Ejecutaste la migración 003?',
    };
  }
}

export async function deleteContactMessage(id: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { error } = await auth.supabase.from('contact_messages').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/messages');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el mensaje.' };
  }
}
