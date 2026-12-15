'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function RegisterForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push('/cuenta');
        router.refresh();
      } else {
        setNeedsConfirmation(true);
      }
    } catch {
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (needsConfirmation) {
    return (
      <div className="text-center">
        <CheckCircle2 className="w-12 h-12 text-accent-robotics mx-auto mb-6" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-text-primary mb-3">Revisa tu correo</h2>
        <p className="text-text-secondary font-light mb-8">
          Te enviamos un enlace de confirmación a <strong className="text-text-primary">{email}</strong>.
          Confírmalo y luego inicia sesión.
        </p>
        <Link href="/login" className="btn-accent rounded-xl inline-block">
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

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
          <label htmlFor="registro-nombre" className="block text-sm font-bold text-text-secondary mb-3">
            Nombre completo
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" aria-hidden="true" />
            <input
              id="registro-nombre"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              placeholder="Tu nombre"
              autoComplete="name"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="registro-email" className="block text-sm font-bold text-text-secondary mb-3">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" aria-hidden="true" />
            <input
              id="registro-email"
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
          <label htmlFor="registro-password" className="block text-sm font-bold text-text-secondary mb-3">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" aria-hidden="true" />
            <input
              id="registro-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-accent rounded-xl w-full flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          <ArrowRight size={18} aria-hidden="true" />
        </button>

        <p className="text-center text-text-secondary text-sm font-light">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="text-accent-drones font-bold hover:underline transition-colors">
            Inicia sesión
          </Link>
        </p>
      </form>
    </>
  );
}
