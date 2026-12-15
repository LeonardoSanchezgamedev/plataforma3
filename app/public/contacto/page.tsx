'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function ContactoPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-6xl font-bold text-text-primary mb-6 tracking-tighter"
            >
              Contáctanos
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xl text-text-secondary max-w-xl font-light leading-relaxed mb-10"
            >
              ¿Tienes preguntas sobre nuestros programas, quieres ser voluntario o proponer una colaboración?
              Escríbenos hoy.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {[
                {
                  Icon: Mail,
                  title: 'Correo electrónico',
                  text: 'hello@plataforma3.org',
                },
                {
                  Icon: Phone,
                  title: 'Teléfono',
                  text: '+1 (555) 000-0000',
                },
                {
                  Icon: MapPin,
                  title: 'Dirección',
                  text: 'Av. del Conocimiento 123, Ciudad Global',
                },
                {
                  Icon: Clock,
                  title: 'Horario',
                  text: 'Lun - Vie, 9:00 - 18:00',
                },
              ].map((contact, i) => {
                const Icon = contact.Icon;
                return (
                  <motion.div
                    key={contact.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex items-start gap-4"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0`}
                      style={{
                        backgroundColor: 'rgba(34, 211, 238, 0.1)',
                        color: '#22d3ee',
                        boxShadow: '0 0 20px rgba(34, 211, 238, 0.2)',
                      }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{contact.title}</h4>
                      <p className="text-text-secondary font-light">{contact.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-panel rounded-3xl p-10"
            >
              <h3 className="font-bold text-text-primary mb-8">Envíanos un mensaje</h3>
              <form className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-3">
                    Nombre
                  </label>
                  <input
                    type="text"
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                    placeholder="Tu nombre"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-3">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                    placeholder="tu@correo.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-3">
                    Mensaje
                  </label>
                  <textarea
                    rows={5}
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light"
                    placeholder="Cuéntanos cómo podemos ayudarte"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn-accent rounded-xl w-full"
                >
                  Enviar mensaje
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
