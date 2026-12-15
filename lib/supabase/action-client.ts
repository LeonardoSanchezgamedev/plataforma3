type SupabaseServerClient = Awaited<
  ReturnType<typeof import('@/lib/supabase/server').createClient>
>;

/**
 * Devuelve un cliente de Supabase para Server Actions.
 * Si las variables de entorno no existen (por ejemplo en una demo local),
 * devuelve null en lugar de lanzar una excepción.
 */
export async function getActionClient(): Promise<SupabaseServerClient | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return null;
  }

  try {
    const { createClient } = await import('@/lib/supabase/server');
    return await createClient();
  } catch {
    return null;
  }
}

export const DB_NOT_CONFIGURED =
  'La base de datos no está configurada. Añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.';

const STAFF_ROLES = ['admin', 'editor'];

export type StaffAuth =
  | { ok: false; error: string }
  | {
      ok: true;
      supabase: SupabaseServerClient;
      user: { id: string; email?: string | null };
      role: string;
    };

/**
 * Verifica que quien invoca una Server Action sea admin o editor.
 * Imprescindible antes de usar el cliente con service_role.
 */
export async function requireStaff(): Promise<StaffAuth> {
  const supabase = await getActionClient();
  if (!supabase) return { ok: false, error: DB_NOT_CONFIGURED };

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { ok: false, error: 'Debes iniciar sesión.' };

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || !STAFF_ROLES.includes(profile.role)) {
      return { ok: false, error: 'No tienes permisos para esta acción.' };
    }

    return {
      ok: true,
      supabase,
      user: { id: user.id, email: user.email },
      role: profile.role,
    };
  } catch {
    return { ok: false, error: 'No se pudo verificar la sesión.' };
  }
}
