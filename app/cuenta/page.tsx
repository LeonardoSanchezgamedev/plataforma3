'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User, Mail, Shield, Save } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CuentaPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    setProfile(profileData);
    setFullName(profileData?.full_name || '');
    setBio(profileData?.bio || '');
    setRole(profileData?.role || 'usuario');
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, bio })
      .eq('id', profile!.id);

    setSaving(false);
    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage('Perfil actualizado correctamente');
      setTimeout(() => setMessage(''), 3000);
    }
  }

  if (loading) {
    return <div className="flex h-[400px] items-center justify-center">Cargando perfil...</div>;
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <p className="text-text-secondary">No hay sesión iniciada.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 px-6">
      <div>
        <h1 className="text-4xl font-bold text-text-primary mb-4 tracking-tighter">Mi Cuenta</h1>
        <p className="text-text-secondary font-light">Gestiona tu perfil de usuario en PLATAFORMA3.</p>
      </div>

      <div className="glass-panel rounded-3xl p-10">
        <div className="flex items-center gap-5 mb-10">
          <div className="w-14 h-14 rounded-full bg-accent-drones/20 text-accent-drones flex items-center justify-center font-bold text-2xl shadow-[0_0_25px_rgba(34,211,238,0.3)]">
            {profile.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 className="font-bold text-text-primary">{profile.full_name || 'Usuario'}</h2>
            <p className="text-text-secondary font-light text-sm">{profile.email || 'Sin correo'}</p>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
              role === 'admin' ? 'text-accent-drones bg-accent-drones/10 border border-accent-drones/20' : 'text-text-secondary bg-white/5 border border-white/10'
            }`}>
              {role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-text-secondary mb-3">
              Nombre completo
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-text-secondary mb-3">
              Biografía
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-accent rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="w-5 h-5" /> Guardar cambios
            </button>
          </div>
        </form>

        {message && (
          <div className="mt-6 p-4 rounded-2xl bg-accent-drones/10 border border-accent-drones/20 text-accent-drones text-sm font-light">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
