'use client';

import { useEffect, useState } from 'react';
import { Trash2, Mail } from 'lucide-react';
import {
  deleteContactMessage,
  listContactMessages,
  type ContactMessageRow,
} from '@/actions/contact-messages';
import {
  AdminHeader,
  EmptyRow,
  ErrorBanner,
  SuccessBanner,
  tdClass,
  thClass,
} from '@/components/admin/ui';

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const result = await listContactMessages();
    if (result.error) setError(result.error);
    setMessages(result.data);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este mensaje?')) return;
    setError('');
    setSuccess('');

    const result = await deleteContactMessage(id);
    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSuccess('Mensaje eliminado.');
    load();
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <AdminHeader
        title="Mensajes de contacto"
        description="Mensajes enviados desde el formulario público de /contacto."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {loading && (
        <div className="glass-panel rounded-3xl p-12 text-center text-text-secondary">Cargando...</div>
      )}

      {!loading && messages.length === 0 && !error && (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <Mail className="w-10 h-10 text-text-muted mx-auto mb-4" aria-hidden="true" />
          <p className="text-text-secondary font-light">Todavía no hay mensajes.</p>
          <p className="text-text-muted text-sm font-light mt-2">
            Cuando alguien use el formulario de contacto aparecerá aquí.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {messages.map((message) => (
          <article key={message.id} className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-bold text-text-primary">{message.name}</h2>
                <a
                  href={`mailto:${message.email}`}
                  className="text-accent-drones text-sm hover:underline"
                >
                  {message.email}
                </a>
              </div>
              <div className="flex items-center gap-4">
                <time className="text-text-muted text-xs font-light" dateTime={message.created_at}>
                  {new Date(message.created_at).toLocaleString('es-ES', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
                <button
                  onClick={() => handleDelete(message.id)}
                  className="text-text-muted hover:text-red-400 transition-colors"
                  aria-label={`Eliminar mensaje de ${message.name}`}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-text-secondary font-light whitespace-pre-wrap">{message.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
