'use client';

import { useEffect, useState } from 'react';
import { Check, Trash2, Clock } from 'lucide-react';
import {
  deleteParticipant,
  listParticipants,
  updateParticipantStatus,
} from '@/actions/participants';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  tdClass,
  thClass,
} from '@/components/admin/ui';

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const result = await listParticipants();
    if (result.error) setError(result.error);
    setParticipants(result.data ?? []);
    setLoading(false);
  }

  async function toggleStatus(participant: any) {
    setError('');
    setSuccess('');
    const next = participant.status === 'attended' ? 'registered' : 'attended';
    const result = await updateParticipantStatus(participant.id, next);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess(next === 'attended' ? 'Marcado como asistente.' : 'Marcado como inscrito.');
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta inscripción?')) return;
    setError('');
    setSuccess('');

    const result = await deleteParticipant(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Inscripción eliminada.');
    load();
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Participantes"
        description="Inscripciones a eventos. Marca quién asistió para tus informes de impacto."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className={thClass}>Evento</th>
              <th className={thClass}>Participante</th>
              <th className={thClass}>Estado</th>
              <th className={thClass}>Fecha</th>
              <th className={`${thClass} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <EmptyRow colSpan={5}>Cargando...</EmptyRow>}

            {!loading &&
              participants.map((participant) => (
                <tr key={participant.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-text-primary font-medium">
                    {participant.events?.title ?? 'Evento eliminado'}
                  </td>
                  <td className={tdClass}>{participant.profiles?.full_name ?? 'Usuario'}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        participant.status === 'attended'
                          ? 'text-green-400 bg-green-500/10 border border-green-500/20'
                          : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                      }`}
                    >
                      {participant.status === 'attended' ? 'Asistió' : 'Inscrito'}
                    </span>
                  </td>
                  <td className={tdClass}>
                    {participant.created_at
                      ? new Date(participant.created_at).toLocaleDateString('es-ES')
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button
                      onClick={() => toggleStatus(participant)}
                      className="text-accent-drones font-bold text-sm inline-flex items-center gap-2 hover:text-cyan-400 transition-colors"
                    >
                      {participant.status === 'attended' ? (
                        <>
                          <Clock className="w-4 h-4" aria-hidden="true" /> Marcar inscrito
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" /> Marcar asistió
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(participant.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                      aria-label="Eliminar inscripción"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && participants.length === 0 && (
              <EmptyRow colSpan={5}>
                Aún no hay inscripciones. Se crean cuando un usuario se inscribe a un evento.
              </EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
