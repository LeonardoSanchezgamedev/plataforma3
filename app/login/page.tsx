import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = {
  title: 'Iniciar sesión | PLATAFORMA3',
  description: 'Accede a tu cuenta y al panel de gestión de PLATAFORMA3.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-6 pt-28 pb-16 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg
          className="w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          stroke="rgba(34, 211, 238, 0.1)"
          strokeWidth="1"
        >
          <rect x="5" y="5" width="90" height="90" />
        </svg>
      </div>

      <div className="w-full max-w-md glass-panel rounded-3xl p-10 relative">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl bg-accent-drones flex items-center justify-center text-black font-bold text-lg">
            P3
          </div>
          <span className="font-bold text-xl text-text-primary tracking-tighter">PLATAFORMA3</span>
        </div>
        <h1 className="text-3xl font-bold text-text-primary mb-10 tracking-tighter text-center">
          Iniciar sesión
        </h1>

        <LoginForm nextPath={next ?? null} />
      </div>
    </main>
  );
}
