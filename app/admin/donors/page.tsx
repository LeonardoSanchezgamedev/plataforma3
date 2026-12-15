'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createDonor, deleteDonor, listDonors } from '@/actions/donors';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  inputClass,
  labelClass,
  tdClass,
  thClass,
} from '@/components/admin/ui';

interface Donor {
  id: string;
  name: string;
  email: string | null;
  amount: number | null;
  donation_date: string | null;
  notes: string | null;
}

export default function DonorsPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const result = await listDonors();
    if (result.error) setError(result.error);
    setDonors((result.data ?? []) as Donor[]);
    setLoading(false);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');

    const result = await createDonor(new FormData(form));

    if ('error' in result) {
      setError(result.error);
      return;
    }

    form.reset();
    setSuccess('Donante registrado.');
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este registro de donante?')) return;
    setError('');
    setSuccess('');

    const result = await deleteDonor(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Registro eliminado.');
    load();
  }

  const total = donors.reduce((sum, donor) => sum + Number(donor.amount ?? 0), 0);
  const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Donantes"
        description="Registro interno de donaciones. Sólo los administradores pueden ver estos datos."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="grid md:grid-cols-3 gap-6">
        <div className="glass-panel rounded-3xl p-8">
          <p className="text-text-secondary text-sm font-light mb-2">Donantes registrados</p>
          <p className="text-3xl font-bold text-text-primary">{donors.length}</p>
        </div>
        <div className="glass-panel rounded-3xl p-8">
          <p className="text-text-secondary text-sm font-light mb-2">Total recaudado</p>
          <p className="text-3xl font-bold text-text-primary">{currency.format(total)}</p>
        </div>
        <div className="glass-panel rounded-3xl p-8">
          <p className="text-text-secondary text-sm font-light mb-2">Nota</p>
          <p className="text-sm text-text-secondary font-light">
            Los datos son privados: nunca se muestran en la web pública.
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-8 grid md:grid-cols-4 gap-5">
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="donor-name">Nombre</label>
          <input id="donor-name" name="name" className={inputClass} required />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="donor-email">Correo</label>
          <input id="donor-email" name="email" type="email" className={inputClass} />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="donor-amount">Importe (€)</label>
          <input id="donor-amount" name="amount" type="number" step="0.01" className={inputClass} />
        </div>
        <div className="flex flex-col">
          <label className={labelClass} htmlFor="donor-notes">Notas</label>
          <input id="donor-notes" name="notes" className={inputClass} />
        </div>
        <button type="submit" className="btn-accent rounded-xl md:col-span-4 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" aria-hidden="true" /> Registrar donante
        </button>
      </form>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Nombre</th>
              <th className={thClass}>Correo</th>
              <th className={thClass}>Importe</th>
              <th className={thClass}>Fecha</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={5}>Cargando...</EmptyRow>}

            {!loading &&
              donors.map((donor) => (
                <tr key={donor.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-text-primary font-medium">{donor.name}</td>
                  <td className={tdClass}>{donor.email || '—'}</td>
                  <td className="px-6 py-4 text-text-primary font-bold">
                    {donor.amount != null ? currency.format(Number(donor.amount)) : '—'}
                  </td>
                  <td className={tdClass}>
                    {donor.donation_date
                      ? new Date(donor.donation_date).toLocaleDateString('es-ES')
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(donor.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                      aria-label={`Eliminar ${donor.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && donors.length === 0 && (
              <EmptyRow colSpan={5}>No hay donantes registrados todavía.</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
