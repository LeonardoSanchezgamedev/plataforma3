'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createEvent(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('events').insert({
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    date: formData.get('date') as string,
    location: formData.get('location') as string,
    area_id: formData.get('area_id') as string || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  return { success: true };
}

export async function updateEvent(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('events')
    .update({
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      date: formData.get('date') as string,
      location: formData.get('location') as string,
      area_id: formData.get('area_id') as string || null,
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  return { success: true };
}

export async function deleteEvent(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('events').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  return { success: true };
}

export async function getEvents() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*, areas(name)')
    .order('date', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data, error: null };
}
