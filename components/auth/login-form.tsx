'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useTheme } from 'next-themes';
import { createClient } from '@/lib/supabase/client';
import { isP3Theme, THEME_STORAGE_KEY } from '@/components/theme-provider';

const STAFF_ROLES = ['admin', 'editor'];

function translateError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
  }
  if (normalized.includes('supabaseurl is required') || normalized.includes('supabase key')) {
    return 'La conexión con la base de datos no está configurada todavía.';
  }
  return message;
}

export function LoginForm({ nextPath }: { nextPath: string | null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { setTheme } = useTheme();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(translateError(signInError.message));
        return;
      }

      let destination = nextPath ?? '/cuenta';

      if (!nextPath) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          // select('*') funciona aunque la columna theme_preference aún no exista
          // (migración 998 pendiente) y evita bloquear el acceso al CRM.
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

          if (profile && STAFF_ROLES.includes(profile.role)) {
            destination = '/admin';
          }

          // Si el usuario aún no tiene preferencia local, usar la de su perfil.
          let hasLocalTheme = false;
          try {
            hasLocalTheme = Boolean(window.localStorage.getItem(THEME_STORAGE_KEY));
          } catch {
            hasLocalTheme = false;
          }
          if (!hasLocalTheme && isP3Theme(profile?.theme_preference)) {
            setTheme(profile.theme_preference);
          }
        }
      }

      router.push(destination);
      router.refresh();
    } catch {
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div
          role="alert"
          className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-light"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="login-email" className="block text-sm font-bold text-text-secondary mb-3">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              placeholder="tu@correo.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-bold text-text-secondary mb-3">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" aria-hidden="true" />
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-accent rounded-xl w-full flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
          <ArrowRight size={18} aria-hidden="true" />
        </button>

        <p className="text-center text-text-secondary text-sm font-light">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="text-accent-drones font-bold hover:underline transition-colors">
            Regístrate
          </Link>
        </p>
      </form>
    </>
  );
}
