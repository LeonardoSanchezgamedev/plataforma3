'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { sendContactMessage } from '@/actions/contact';

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setLoading(true);

    const result = await sendContactMessage(new FormData(form));

    setLoading(false);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    setSent(true);
    form.reset();
  }

  if (sent) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center">
        <CheckCircle2 className="w-12 h-12 text-accent-robotics mx-auto mb-6" aria-hidden="true" />
        <h3 className="text-2xl font-bold text-text-primary mb-3">Mensaje enviado</h3>
        <p className="text-text-secondary font-light mb-8">
          Gracias por escribirnos. Te responderemos lo antes posible.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="px-6 py-3 rounded-xl border border-white/20 bg-white/5 text-text-primary font-bold hover:bg-white/10 transition-all duration-300"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-10">
      <h3 className="font-bold text-text-primary mb-8">Envíanos un mensaje</h3>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-light"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="contacto-nombre" className="block text-sm font-bold text-text-secondary mb-3">
            Nombre
          </label>
          <input
            id="contacto-nombre"
            name="name"
            type="text"
            className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            placeholder="Tu nombre"
            required
          />
        </div>
        <div>
          <label htmlFor="contacto-email" className="block text-sm font-bold text-text-secondary mb-3">
            Correo electrónico
          </label>
          <input
            id="contacto-email"
            name="email"
            type="email"
            className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            placeholder="tu@correo.com"
            required
          />
        </div>
        <div>
          <label htmlFor="contacto-mensaje" className="block text-sm font-bold text-text-secondary mb-3">
            Mensaje
          </label>
          <textarea
            id="contacto-mensaje"
            name="message"
            rows={5}
            className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
            placeholder="Cuéntanos cómo podemos ayudarte"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-accent rounded-xl w-full flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Send className="w-5 h-5" aria-hidden="true" />
          {loading ? 'Enviando...' : 'Enviar mensaje'}
        </button>
        <p className="text-text-muted text-xs font-light leading-relaxed">
          Al enviar aceptas nuestra{' '}
          <a href="/privacidad" className="text-accent-drones hover:underline">
            política de privacidad
          </a>
          .
        </p>
      </form>
    </div>
  );
}
