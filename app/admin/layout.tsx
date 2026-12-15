import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { isSupabaseConfigured } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';

const STAFF_ROLES = ['admin', 'editor'];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();

  let userEmail: string | null = null;
  let role: string | null = null;
  let authenticated = false;

  if (configured) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        authenticated = true;
        userEmail = user.email ?? null;
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        role = profile?.role ?? null;
      }
    } catch {
      // Si Supabase falla no bloqueamos el renderizado.
    }
  }

  // Importante: redirect() va FUERA del try/catch para no capturar su excepción.
  if (configured && !authenticated) {
    redirect('/login?next=/admin');
  }

  if (configured && authenticated && (!role || !STAFF_ROLES.includes(role))) {
    redirect('/cuenta?error=sin-permiso');
  }

  return (
    <AdminShell email={userEmail} role={role} configured={configured}>
      {children}
    </AdminShell>
  );
}
