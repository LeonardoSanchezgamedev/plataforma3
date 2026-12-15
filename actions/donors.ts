'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

export async function listDonors() {
  const auth = await requireStaff();
  if (!auth.ok) return { data: [] as any[], error: auth.error };

  try {
    const { data, error } = await auth.supabase
      .from('donors')
      .select('*')
      .order('donation_date', { ascending: false });

    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function createDonor(formData: FormData): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'El nombre del donante es obligatorio.' };

  try {
    const amountRaw = Number(formData.get('amount'));

    const { error } = await auth.supabase.from('donors').insert({
      name,
      email: String(formData.get('email') ?? '') || null,
      amount: Number.isFinite(amountRaw) ? amountRaw : null,
      notes: String(formData.get('notes') ?? '') || null,
    });

    if (error) return { error: error.message };

    revalidatePath('/admin/donors');
    return { success: true };
  } catch {
    return { error: 'No se pudo registrar el donante.' };
  }
}

export async function deleteDonor(id: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  try {
    const { error } = await auth.supabase.from('donors').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/donors');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar el donante.' };
  }
}
