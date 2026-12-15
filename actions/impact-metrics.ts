'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateImpactMetric(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('impact_metrics')
    .update({
      metric_name: formData.get('metric_name') as string,
      value: Number(formData.get('value')),
      unit: formData.get('unit') as string,
      area_id: formData.get('area_id') as string,
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/impact-metrics');
  revalidatePath('/impacto');
  return { success: true };
}

export async function getImpactMetrics() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('impact_metrics')
    .select('*, areas(name, slug, color_accent)')
    .order('metric_name');

  if (error) {
    return { data: [], error: error.message };
  }

  return { data, error: null };
}

export async function getAreas() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('areas').select('*').order('name');

  if (error) {
    return { data: [], error: error.message };
  }

  return { data, error: null };
}
