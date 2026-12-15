'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createContentItem(formData: FormData) {
  const supabase = await createClient();
  const title = formData.get('title') as string;
  const slug = formData.get('slug') as string;
  const content = formData.get('content') as string;
  const areaId = formData.get('area_id') as string;
  const status = (formData.get('status') as 'draft' | 'published') || 'draft';

  const { error } = await supabase.from('content_items').insert({
    title,
    slug,
    content,
    area_id: areaId || null,
    status,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/content');
  return { success: true };
}

export async function updateContentItem(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('content_items')
    .update({
      title: formData.get('title') as string,
      slug: formData.get('slug') as string,
      content: formData.get('content') as string,
      area_id: formData.get('area_id') as string || null,
      status: formData.get('status') as 'draft' | 'published',
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/content');
  return { success: true };
}

export async function deleteContentItem(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('content_items').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/content');
  return { success: true };
}

export async function getContentItems() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('content_items')
    .select('*, areas(name), profiles(full_name)')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data, error: null };
}
