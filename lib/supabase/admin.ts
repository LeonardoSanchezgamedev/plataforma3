import { createClient } from '@supabase/supabase-js';

/**
 * Cliente con permisos de servicio. SOLO debe usarse en el servidor
 * (Server Actions / Route Handlers) y NUNCA exponerse al navegador.
 *
 * Se utiliza para operaciones que RLS no permite, como leer el correo
 * de los usuarios desde auth.users o cambiar roles.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret) return null;

  try {
    return createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}
