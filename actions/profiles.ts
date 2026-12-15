'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/supabase/action-client';
import { createAdminClient } from '@/lib/supabase/admin';

type ActionResult = { success: true } | { error: string };
type Role = 'admin' | 'editor' | 'usuario';

export interface UserRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: Role;
  created_at: string | null;
  last_sign_in_at: string | null;
}

const VALID_ROLES: Role[] = ['admin', 'editor', 'usuario'];

export async function listUsers() {
  const auth = await requireStaff();
  if (!auth.ok) return { data: [] as UserRow[], error: auth.error };

  if (auth.role !== 'admin') {
    return { data: [] as UserRow[], error: 'Sólo un administrador puede gestionar usuarios.' };
  }

  try {
    const { data: profiles, error } = await auth.supabase
      .from('profiles')
      .select('id, full_name, role, created_at')
      .order('created_at', { ascending: false });

    if (error) return { data: [] as UserRow[], error: error.message };

    // Los correos viven en auth.users: requieren permisos de servicio.
    const emails = new Map<string, { email: string | null; lastSignIn: string | null }>();
    const admin = createAdminClient();

    if (admin) {
      try {
        const { data: authData } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
        for (const user of authData?.users ?? []) {
          emails.set(user.id, {
            email: user.email ?? null,
            lastSignIn: user.last_sign_in_at ?? null,
          });
        }
      } catch {
        // sin permisos de servicio simplemente no mostramos correos
      }
    }

    const rows: UserRow[] = (profiles ?? []).map((profile: any) => ({
      id: profile.id,
      full_name: profile.full_name,
      email: emails.get(profile.id)?.email ?? null,
      role: profile.role,
      created_at: profile.created_at,
      last_sign_in_at: emails.get(profile.id)?.lastSignIn ?? null,
    }));

    return { data: rows, error: null };
  } catch {
    return { data: [] as UserRow[], error: 'No se pudo cargar la lista de usuarios.' };
  }
}

export async function updateUserRole(id: string, role: string): Promise<ActionResult> {
  const auth = await requireStaff();
  if (!auth.ok) return { error: auth.error };

  if (auth.role !== 'admin') {
    return { error: 'Sólo un administrador puede cambiar roles.' };
  }

  if (!VALID_ROLES.includes(role as Role)) {
    return { error: 'Rol no válido.' };
  }

  if (auth.user.id === id && role !== 'admin') {
    return { error: 'No puedes quitarte a ti mismo el rol de administrador.' };
  }

  try {
    const { error } = await auth.supabase
      .from('profiles')
      .update({ role })
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/admin/users');
    return { success: true };
  } catch {
    return { error: 'No se pudo actualizar el rol.' };
  }
}
