import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { ContactForm } from '@/components/contact/contact-form';

export const metadata: Metadata = {
  title: 'Contacto | PLATAFORMA3',
  description: 'Escríbenos para participar en nuestros programas o proponer una colaboración.',
};

const contactItems = [
  { Icon: Mail, title: 'Correo electrónico', text: 'hello@plataforma3.org' },
  { Icon: Phone, title: 'Teléfono', text: '+1 (555) 000-0000' },
  { Icon: MapPin, title: 'Dirección', text: 'Av. del Conocimiento 123, Ciudad Global' },
  { Icon: Clock, title: 'Horario', text: 'Lun - Vie, 9:00 - 18:00' },
];

export default function ContactoPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-8 md:p-12 mb-16">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-text-muted mb-4">
              Contacto
            </p>
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary mb-6 tracking-tighter">
              Contáctanos
            </h1>
            <p className="text-xl text-text-secondary max-w-xl font-light leading-relaxed">
              ¿Tienes preguntas sobre nuestros programas, quieres ser voluntario o proponer una
              colaboración? Escríbenos hoy.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              {contactItems.map(({ Icon, title, text }) => (
                <div key={title} className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'rgba(34, 211, 238, 0.1)',
                      color: '#22d3ee',
                      boxShadow: '0 0 20px rgba(34, 211, 238, 0.2)',
                    }}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-bold text-text-primary">{title}</h2>
                    <p className="text-text-secondary font-light">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
