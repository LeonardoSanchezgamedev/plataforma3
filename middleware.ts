import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const STAFF_ROLES = new Set(['admin', 'editor']);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Sin credenciales de Supabase no es posible autenticar.
  // Dejamos pasar la petición para que la web pública nunca devuelva un 500.
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  try {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: '', ...options });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (pathname.startsWith('/admin') || pathname.startsWith('/cuenta')) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('next', pathname);
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }

    // El CRM sólo está disponible para administradores y editores.
    if (pathname.startsWith('/admin')) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (!profile || !STAFF_ROLES.has(profile.role)) {
        return NextResponse.redirect(new URL('/cuenta?error=sin-permiso', request.url));
      }
    }

    return response;
  } catch {
    // Cualquier fallo de red/Supabase no debe tumbar la navegación.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/admin/:path*', '/cuenta/:path*'],
};
