'use server';

import { requireStaff } from '@/lib/supabase/action-client';

export interface DashboardStats {
  users: number;
  content: number;
  events: number;
  donors: number;
  messages: number;
  areas: number;
}

const EMPTY: DashboardStats = {
  users: 0,
  content: 0,
  events: 0,
  donors: 0,
  messages: 0,
  areas: 0,
};

async function count(
  supabase: any,
  table: string,
  apply?: (query: any) => any
): Promise<number> {
  try {
    let query = supabase.from(table).select('*', { count: 'exact', head: true });
    if (apply) query = apply(query);
    const { count: total, error } = await query;
    if (error) return 0;
    return total ?? 0;
  } catch {
    return 0;
  }
}

export async function getDashboardStats(): Promise<{ data: DashboardStats; error: string | null }> {
  const auth = await requireStaff();
  if (!auth.ok) return { data: EMPTY, error: auth.error };

  const supabase = auth.supabase;

  const [users, content, events, donors, messages, areas] = await Promise.all([
    count(supabase, 'profiles'),
    count(supabase, 'content_items', (q: any) => q.eq('status', 'published')),
    count(supabase, 'events'),
    count(supabase, 'donors'),
    count(supabase, 'contact_messages'),
    count(supabase, 'areas'),
  ]);

  return { data: { users, content, events, donors, messages, areas }, error: null };
}
