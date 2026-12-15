import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, KeyRound, MousePointerClick, ShieldCheck, Wand2, AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Guía de uso del CRM | PLATAFORMA3',
  description: 'Cómo acceder y usar el panel de administración de PLATAFORMA3 sin tocar código.',
};

const sectionClass = 'glass-panel rounded-3xl p-8 md:p-10';

export default function AyudaPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-text-muted mb-3">Manual</p>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">
          Guía de uso del CRM
        </h1>
        <p className="text-text-secondary font-light">
          Todo lo que puedes cambiar en la web sin tocar una sola línea de código.
        </p>
      </div>

      {/* 1. Acceso */}
      <section className={sectionClass} aria-labelledby="acceso">
        <div className="flex items-center gap-3 mb-6">
          <KeyRound className="w-6 h-6 text-accent-drones" aria-hidden="true" />
          <h2 id="acceso" className="text-2xl font-bold text-text-primary">
            1. Cómo acceder
          </h2>
        </div>

        <ol className="space-y-4 text-text-secondary font-light list-decimal list-inside">
          <li>
            Abre{' '}
            <code className="px-2 py-1 rounded bg-black/40 text-text-primary text-sm">
              /login
            </code>{' '}
            en tu web y entra con tu correo y contraseña.
          </li>
          <li>
            Si tu cuenta tiene rol <strong className="text-text-primary">admin</strong> o{' '}
            <strong className="text-text-primary">editor</strong>, el sistema te llevará
            automáticamente a{' '}
            <code className="px-2 py-1 rounded bg-black/40 text-text-primary text-sm">/admin</code>.
          </li>
          <li>
            También puedes escribir la dirección directamente:{' '}
            <code className="px-2 py-1 rounded bg-black/40 text-text-primary text-sm">
              https://tu-dominio/admin
            </code>
          </li>
          <li>
            Si no tienes permisos, te redirigirá a{' '}
            <code className="px-2 py-1 rounded bg-black/40 text-text-primary text-sm">/cuenta</code>{' '}
            con un aviso.
          </li>
        </ol>

        <p className="mt-6 text-text-secondary font-light">
          ¿No tienes cuenta? Regístrate en{' '}
          <Link href="/registro" className="text-accent-drones font-bold hover:underline">
            /registro
          </Link>
          . El primer administrador se asigna manualmente una sola vez (ver punto 2).
        </p>
      </section>

      {/* 2. Primer admin */}
      <section className={sectionClass} aria-labelledby="primer-admin">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="w-6 h-6 text-accent-robotics" aria-hidden="true" />
          <h2 id="primer-admin" className="text-2xl font-bold text-text-primary">
            2. Crear el primer administrador
          </h2>
        </div>

        <p className="text-text-secondary font-light mb-4">
          Regístrate primero en la web. Después, en Supabase → <strong>SQL Editor</strong>:
        </p>

        <pre className="bg-black/50 border border-white/10 rounded-2xl p-5 overflow-x-auto text-sm text-text-secondary">
{`update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');`}
        </pre>

        <p className="mt-4 text-text-secondary font-light">
          A partir de ahí ya puedes asignar roles al resto de usuarios desde{' '}
          <strong className="text-text-primary">Usuarios</strong> en el CRM.
        </p>
      </section>

      {/* 3. Qué se puede editar */}
      <section className={sectionClass} aria-labelledby="que-editar">
        <div className="flex items-center gap-3 mb-6">
          <MousePointerClick className="w-6 h-6 text-accent-chess" aria-hidden="true" />
          <h2 id="que-editar" className="text-2xl font-bold text-text-primary">
            3. Qué puedes cambiar sin tocar código
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 pr-4 text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Sección del CRM
                </th>
                <th className="py-3 pr-4 text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Qué controla
                </th>
                <th className="py-3 text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Dónde se ve
                </th>
              </tr>
            </thead>
            <tbody className="text-text-secondary font-light">
              {[
                ['Actividad', 'Áreas y disciplinas (nombre, color, descripción)', '/actividad'],
                ['Contenido', 'Artículos de la biblioteca (borrador o publicado)', '/biblioteca'],
                ['Eventos', 'Eventos con fecha, lugar y área', 'Panel y futuras agendas'],
                ['Métricas', 'Cifras de impacto por área', '/impacto'],
                ['Donantes', 'Registro privado de donaciones', 'Sólo CRM'],
                ['Participantes', 'Inscripciones y asistencia a eventos', 'Sólo CRM'],
                ['Mensajes', 'Mensajes del formulario de contacto', 'Sólo CRM'],
                ['Usuarios', 'Roles: admin, editor, usuario', 'Acceso al CRM'],
              ].map(([section, what, where]) => (
                <tr key={section} className="border-b border-white/5">
                  <td className="py-4 pr-4 font-bold text-text-primary">{section}</td>
                  <td className="py-4 pr-4">{what}</td>
                  <td className="py-4">
                    <code className="px-2 py-0.5 rounded bg-black/40 text-text-primary text-xs">
                      {where}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Añadir disciplina */}
      <section className={sectionClass} aria-labelledby="nueva-area">
        <div className="flex items-center gap-3 mb-6">
          <Wand2 className="w-6 h-6 text-accent-culture" aria-hidden="true" />
          <h2 id="nueva-area" className="text-2xl font-bold text-text-primary">
            4. Añadir una disciplina nueva a Actividad
          </h2>
        </div>

        <ol className="space-y-3 text-text-secondary font-light list-decimal list-inside">
          <li>
            Entra en <strong className="text-text-primary">Actividad</strong> dentro del CRM.
          </li>
          <li>Escribe el nombre (por ejemplo «Ciencias») y deja el slug vacío: se genera solo.</li>
          <li>Elige un color de acento y una descripción breve.</li>
          <li>Pulsa <strong className="text-text-primary">Crear área</strong>.</li>
          <li>
            La nueva disciplina aparecerá automáticamente como pestaña en{' '}
            <code className="px-2 py-1 rounded bg-black/40 text-text-primary text-sm">
              /actividad
            </code>{' '}
            y podrás asignarle contenido y eventos.
          </li>
        </ol>

        <p className="mt-6 text-text-secondary font-light">
          La sección <strong className="text-text-primary">Cultura</strong> se mantiene aparte:
          las áreas con slug <code className="px-1.5 py-0.5 rounded bg-black/40">cultura</code>{' '}
          se muestran en <code className="px-1.5 py-0.5 rounded bg-black/40">/cultura</code>.
        </p>
      </section>

      {/* 5. Flujo */}
      <section className={sectionClass} aria-labelledby="flujo">
        <h2 id="flujo" className="text-2xl font-bold text-text-primary mb-6">
          5. Flujo recomendado para publicar
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Crear', text: 'Añade el contenido como borrador.' },
            { step: '2', title: 'Revisar', text: 'Comprueba el texto y el área asignada.' },
            { step: '3', title: 'Publicar', text: 'Pulsa «Publicar» y aparece en la web.' },
          ].map((item) => (
            <div key={item.step} className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <span className="inline-flex w-8 h-8 rounded-xl bg-accent-drones/20 text-accent-drones items-center justify-center font-bold mb-3">
                {item.step}
              </span>
              <h3 className="font-bold text-text-primary mb-2">{item.title}</h3>
              <p className="text-text-secondary text-sm font-light">{item.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-text-secondary font-light">
          Ningún cambio del CRM requiere volver a desplegar la web: se guarda en la base de datos y
          se refleja al instante.
        </p>
      </section>

      {/* 6. Problemas */}
      <section className={sectionClass} aria-labelledby="problemas">
        <div className="flex items-center gap-3 mb-6">
          <AlertTriangle className="w-6 h-6 text-amber-400" aria-hidden="true" />
          <h2 id="problemas" className="text-2xl font-bold text-text-primary">
            6. Problemas frecuentes
          </h2>
        </div>

        <dl className="space-y-5 text-text-secondary font-light">
          <div>
            <dt className="font-bold text-text-primary mb-1">«No tienes permisos para esta acción»</dt>
            <dd>Tu perfil no tiene rol admin o editor. Pide a un administrador que lo cambie.</dd>
          </div>
          <div>
            <dt className="font-bold text-text-primary mb-1">«La base de datos no está configurada»</dt>
            <dd>
              Faltan <code className="px-1.5 py-0.5 rounded bg-black/40">NEXT_PUBLIC_SUPABASE_URL</code> o{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/40">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{' '}
              en Vercel.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-text-primary mb-1">No veo los correos en Usuarios</dt>
            <dd>
              Falta <code className="px-1.5 py-0.5 rounded bg-black/40">SUPABASE_SECRET_KEY</code>. Es
              opcional: el resto del CRM funciona igual.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-text-primary mb-1">Los mensajes de contacto no aparecen</dt>
            <dd>
              Falta ejecutar la migración{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/40">003_contact_messages.sql</code> en
              Supabase.
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap gap-4">
        <Link href="/admin" className="btn-accent rounded-xl inline-flex items-center gap-2">
          Volver al panel <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          href="/"
          className="px-6 py-4 rounded-xl border border-white/20 bg-white/5 text-text-primary font-bold hover:bg-white/10 transition-all duration-300"
        >
          Ver la web pública
        </Link>
      </div>
    </div>
  );
}
