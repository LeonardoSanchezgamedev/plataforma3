'use server';

import { revalidatePath } from 'next/cache';
import { DB_NOT_CONFIGURED, getActionClient } from '@/lib/supabase/action-client';

type ActionResult = { success: true } | { error: string };

export async function getImpactMetrics() {
  const supabase = await getActionClient();
  if (!supabase) return { data: [] as any[], error: null };

  try {
    const { data, error } = await supabase
      .from('impact_metrics')
      .select('*, areas(name, slug, color_accent)')
      .order('metric_name');

    if (error) return { data: [] as any[], error: error.message };
    return { data: data ?? [], error: null };
  } catch {
    return { data: [] as any[], error: 'No se pudo conectar con la base de datos.' };
  }
}

export async function getAreas() {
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

export async function updateImpactMetric(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const rawValue = Number(formData.get('value'));

    const { error } = await supabase
      .from('impact_metrics')
      .update({
        metric_name: String(formData.get('metric_name') ?? ''),
        value: Number.isFinite(rawValue) ? rawValue : 0,
        unit: String(formData.get('unit') ?? ''),
        area_id: String(formData.get('area_id') ?? '') || null,
      })
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/admin/impact-metrics');
    revalidatePath('/impacto');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar la métrica.' };
  }
}

export async function createImpactMetric(formData: FormData): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  const areaId = String(formData.get('area_id') ?? '');
  const metricName = String(formData.get('metric_name') ?? '').trim();

  if (!areaId || !metricName) {
    return { error: 'Selecciona un área y escribe el nombre de la métrica.' };
  }

  try {
    const rawValue = Number(formData.get('value'));

    const { error } = await supabase.from('impact_metrics').insert({
      area_id: areaId,
      metric_name: metricName,
      value: Number.isFinite(rawValue) ? rawValue : 0,
      unit: String(formData.get('unit') ?? ''),
    });

    if (error) return { error: error.message };

    revalidatePath('/admin/impact-metrics');
    revalidatePath('/impacto');
    return { success: true };
  } catch {
    return { error: 'No se pudo crear la métrica.' };
  }
}

export async function deleteImpactMetric(id: string): Promise<ActionResult> {
  const supabase = await getActionClient();
  if (!supabase) return { error: DB_NOT_CONFIGURED };

  try {
    const { error } = await supabase.from('impact_metrics').delete().eq('id', id);
    if (error) return { error: error.message };

    revalidatePath('/admin/impact-metrics');
    revalidatePath('/impacto');
    return { success: true };
  } catch {
    return { error: 'No se pudo eliminar la métrica.' };
  }
}
