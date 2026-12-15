'use client';

import { motion } from 'framer-motion';

export default function PrivacidadPage() {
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
              Política de Privacidad
            </motion.h1>
          </div>

          <div className="space-y-10 text-text-secondary font-light leading-relaxed">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="prose prose-invert max-w-none"
            >
              <h2 className="font-bold text-text-primary mb-4 text-xl">1. Responsable del tratamiento</h2>
              <p className="mb-6">
                PLATAFORMA3 (en adelante, "la ONG") es responsable del tratamiento de los datos
                personales recabados a través de este sitio web, de conformidad con el Reglamento
                General de Protección de Datos (RGPD) y la normativa aplicable.
              </p>

              <h2 className="font-bold text-text-primary mb-4 text-xl mt-8">2. Finalidad del tratamiento</h2>
              <p className="mb-6">
                Los datos recopilados se utilizan para: gestionar inscripciones a eventos, procesar
                donaciones, enviar comunicaciones institucionales y administrar cuentas de usuario.
              </p>

              <h2 className="font-bold text-text-primary mb-4 text-xl mt-8">3. Base jurídica</h2>
              <p className="mb-6">
                El tratamiento se basa en el consentimiento del interesado, la ejecución de un
                contrato y el interés legítimo de la ONG en el cumplimiento de sus fines.
              </p>

              <h2 className="font-bold text-text-primary mb-4 text-xl mt-8">4. Derechos del usuario</h2>
              <p className="mb-6">
                Puede acceder, rectificar, suprimir, limitar u oponerse al tratamiento de sus datos,
                así como solicitar la portabilidad de los mismos, enviando una solicitud a
                privacy@plataforma3.org.
              </p>

              <h2 className="font-bold text-text-primary mb-4 text-xl mt-8">5. Conservación de datos</h2>
              <p className="mb-6">
                Los datos se conservarán mientras sea necesario para la finalidad para la que fueron
                recabados o hasta que el usuario solicite su eliminación.
              </p>

              <h2 className="font-bold text-text-primary mb-4 text-xl mt-8">6. Cookies y analítica</h2>
              <p className="mb-6">
                Utilizamos Plausible Analytics, una herramienta cookieless y anónima que no almacena
                datos personales de los usuarios.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
