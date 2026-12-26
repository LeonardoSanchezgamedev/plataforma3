'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Save, LayoutDashboard, ShieldAlert, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { isP3Theme } from '@/components/theme-provider';

const STAFF_ROLES = ['admin', 'editor'];

export default function CuentaPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('');
  const [themePreference, setThemePreference] = useState<'dark' | 'navy'>('dark');
  const { setTheme } = useTheme();
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'sin-permiso') {
      setErrorMessage(
        'Tu cuenta no tiene permisos para acceder al panel de administración. Pide a un administrador que te asigne el rol adecuado.'
      );
    }
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        setLoadError(error.message);
        setLoading(false);
        return;
      }

      let current = profileData;

      // Si el trigger no creó el perfil, lo creamos aquí (RLS lo permite).
      if (!current) {
        const fallbackName =
          (user.user_metadata?.full_name as string | undefined) ?? user.email ?? '';
        const { data: created } = await supabase
          .from('profiles')
          .insert({ id: user.id, full_name: fallbackName })
          .select('*')
          .maybeSingle();
        current = created;
      }

      setProfile(current);
      setFullName(current?.full_name ?? '');
      setBio(current?.bio ?? '');
      setRole(current?.role ?? 'usuario');
      setThemePreference(isP3Theme(current?.theme_preference) ? current.theme_preference : 'dark');
    } catch {
      setLoadError('No se pudo cargar el perfil. Revisa la configuración de Supabase.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage('');

    try {
      const supabase = createClient();
      // La columna theme_preference llega con la migración 998: si aún no existe,
      // guardamos el resto del perfil sin romper la edición.
      const hasThemeColumn =
        Boolean(profile) && Object.prototype.hasOwnProperty.call(profile, 'theme_preference');
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          bio,
          ...(hasThemeColumn ? { theme_preference: themePreference } : {}),
        })
        .eq('id', profile.id);

      if (error) {
        setMessage(`Error: ${error.message}`);
      } else {
        setTheme(themePreference);
        setMessage('Perfil actualizado correctamente');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch {
      setMessage('No se pudo guardar el perfil.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center">Cargando perfil...</div>;
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 pt-24">
        <p className="text-text-secondary mb-6">
          {loadError || 'No hay sesión iniciada.'}
        </p>
        <Link href="/login" className="btn-accent rounded-xl">
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 px-6 pt-28 pb-20">
      <div>
        <h1 className="text-4xl font-bold text-text-primary mb-4 tracking-tighter">Mi Cuenta</h1>
        <p className="text-text-secondary font-light">Gestiona tu perfil de usuario en PLATAFORMA3.</p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-sm font-light flex items-start gap-3"
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-10">
          <div className="w-14 h-14 rounded-full bg-accent-drones/20 text-accent-drones flex items-center justify-center font-bold text-2xl shadow-[0_0_25px_rgba(34,211,238,0.3)]">
            {fullName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-text-primary">{fullName || 'Usuario'}</h2>
            <span
              className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                STAFF_ROLES.includes(role)
                  ? 'text-accent-drones bg-accent-drones/10 border border-accent-drones/20'
                  : 'text-text-secondary bg-white/5 border border-white/10'
              }`}
            >
              {role}
            </span>
          </div>
          {STAFF_ROLES.includes(role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-text-primary font-bold text-sm hover:bg-white/10 transition-all duration-300"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              Ir al CRM
            </Link>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label htmlFor="cuenta-nombre" className="block text-sm font-bold text-text-secondary mb-3">
              Nombre completo
            </label>
            <input
              id="cuenta-nombre"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            />
          </div>
          <div>
            <label htmlFor="cuenta-bio" className="block text-sm font-bold text-text-secondary mb-3">
              Biografía
            </label>
            <textarea
              id="cuenta-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={4}
              className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            />
          </div>
          <div>
            <label htmlFor="cuenta-tema" className="block text-sm font-bold text-text-secondary mb-3">
              <span className="inline-flex items-center gap-2">
                <Palette className="w-4 h-4" aria-hidden="true" /> Tema de la interfaz
              </span>
            </label>
            <select
              id="cuenta-tema"
              value={themePreference}
              onChange={(event) =>
                setThemePreference(event.target.value === 'navy' ? 'navy' : 'dark')
              }
              className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            >
              <option value="dark">Oscuro (original)</option>
              <option value="navy">Azul marino y dorado</option>
            </select>
            <p className="mt-2 text-xs text-text-muted font-light">
              Se guarda en tu perfil y se aplica cuando inicias sesión en otro dispositivo.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-accent rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="w-5 h-5" aria-hidden="true" /> Guardar cambios
            </button>
          </div>
        </form>

        {message && (
          <div
            role="status"
            className="mt-6 p-4 rounded-2xl bg-accent-drones/10 border border-accent-drones/20 text-accent-drones text-sm font-light"
          >
            {message}
          </div>
        )}
      </motion.div>
    </div>
  );
}
