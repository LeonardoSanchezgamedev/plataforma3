'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { listUsers, updateUserRole, type UserRow } from '@/actions/profiles';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  tdClass,
  thClass,
} from '@/components/admin/ui';

const ROLES = ['admin', 'editor', 'usuario'];

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const result = await listUsers();
    if (result.error) setError(result.error);
    setUsers(result.data);
    setLoading(false);
  }

  async function handleRoleChange(id: string, role: string) {
    setError('');
    setSuccess('');

    const result = await updateUserRole(id, role);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Rol actualizado.');
    load();
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Usuarios y roles"
        description="Asigna permisos: admin (todo), editor (contenido y eventos) o usuario (sólo su cuenta)."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div
        className="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm text-text-secondary font-light flex items-start gap-3"
        role="note"
      >
        <ShieldCheck className="w-5 h-5 text-accent-drones shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Para ver los correos de los usuarios, configura también{' '}
          <code className="px-1.5 py-0.5 rounded bg-black/40">SUPABASE_SECRET_KEY</code> en Vercel.
          Sin esa clave el CRM sigue funcionando, pero sólo muestra nombres y roles.
        </p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Nombre</th>
              <th className={thClass}>Correo</th>
              <th className={thClass}>Rol</th>
              <th className={thClass}>Último acceso</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={4}>Cargando...</EmptyRow>}

            {!loading &&
              users.map((user) => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-text-primary font-medium">
                    {user.full_name || 'Sin nombre'}
                  </td>
                  <td className={tdClass}>{user.email || '—'}</td>
                  <td className="px-6 py-4">
                    <label className="sr-only" htmlFor={`role-${user.id}`}>
                      Rol de {user.full_name ?? user.id}
                    </label>
                    <select
                      id={`role-${user.id}`}
                      value={user.role}
                      onChange={(event) => handleRoleChange(user.id, event.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className={tdClass}>
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleString('es-ES', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </td>
                </tr>
              ))}

            {!loading && users.length === 0 && (
              <EmptyRow colSpan={4}>No hay usuarios registrados todavía.</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
