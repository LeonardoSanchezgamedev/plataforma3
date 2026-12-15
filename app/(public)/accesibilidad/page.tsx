'use client';

import { motion } from 'framer-motion';

export default function AccesibilidadPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-text-primary mb-8 tracking-tighter"
            >
              Declaración de Accesibilidad
            </motion.h1>
          </div>

          <div className="space-y-10 text-text-secondary font-light leading-relaxed">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-bold text-text-primary mb-4 text-xl">Conformidad WCAG 2.1 AA</h2>
              <p className="mb-6">
                PLATAFORMA3 se compromete a garantizar la accesibilidad de su sitio web de conformidad
                con las WCAG 2.1 (Web Content Accessibility Guidelines) nivel AA.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-8"
            >
              <h2 className="font-bold text-text-primary mb-4 text-xl">Características implementadas</h2>
              <ul className="list-disc list-inside space-y-4">
                <li className="mb-3">Navegación completa por teclado (Tab, Enter, Espacio, Esc).</li>
                <li className="mb-3">Contraste mínimo de 4.5:1 en texto normal y 3:1 en texto grande.</li>
                <li className="mb-3">Textos alternativos (alt) en todas las imágenes informativas.</li>
                <li className="mb-3">Atributos ARIA para estados, roles y relaciones de componentes.</li>
                <li className="mb-3">Indicador de foco visible en todos los elementos interactivos.</li>
                <li className="mb-3">Estructura semántica de encabezados (h1-h6) y regiones landmarks.</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-8"
            >
              <h2 className="font-bold text-text-primary mb-4 text-xl">Limitaciones conocidas</h2>
              <p className="mb-6">
                Algunos contenidos de terceros (videos embebidos, mapas) pueden no cumplir
                completamente con los requisitos de accesibilidad.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-8"
            >
              <h2 className="font-bold text-text-primary mb-4 text-xl">Contacto para reportar barreras</h2>
              <p className="mb-6">
                Si encuentra alguna barrera de accesibilidad en nuestro sitio web, contáctenos a
                accesibilidad@plataforma3.org. Revisaremos su solicitud a la mayor brevedad posible.
              </p>
              <p className="text-text-muted text-sm font-light">
                Última revisión: {new Date().toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
