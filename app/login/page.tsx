'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (err) {
      setError(err.message);
      return;
    }

    router.push('/admin');
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="rgba(34, 211, 238, 0.1)" strokeWidth="1">
          <rect x="5" y="5" width="90" height="90" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-panel rounded-3xl p-10"
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl bg-accent-drones flex items-center justify-center text-black font-bold text-lg">
            P3
          </div>
          <span className="font-bold text-xl text-text-primary tracking-tighter">PLATAFORMA3</span>
        </div>
        <h1 className="text-3xl font-bold text-text-primary mb-10 tracking-tighter text-center">
          Iniciar sesión
        </h1>

        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-light">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-text-secondary mb-3">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                placeholder="tu@correo.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-text-secondary mb-3">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                placeholder="••••••••"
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
            <ArrowRight size={18} />
          </button>

          <p className="mt-8 text-center text-text-secondary text-sm font-light">
            ¿No tienes cuenta?{' '}
            <a href="/cuenta" className="text-accent-drones font-bold hover:underline transition-colors">
              Regístrate
            </a>
          </p>
        </form>
      </motion.div>
    </main>
  );
}
