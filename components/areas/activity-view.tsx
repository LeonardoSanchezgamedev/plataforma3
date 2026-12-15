import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock3, Sparkles } from 'lucide-react';
import type { AreaDefinition } from '@/lib/areas';

export function ActivityTabs({
  areas,
  currentSlug,
}: {
  areas: AreaDefinition[];
  currentSlug: string;
}) {
  return (
    <nav aria-label="Disciplinas de actividad" className="mb-14">
      <div className="flex flex-wrap gap-3">
        {areas.map((area) => {
          const isActive = area.slug === currentSlug;
          return (
            <Link
              key={area.slug}
              href={`/actividad/${area.slug}`}
              aria-current={isActive ? 'page' : undefined}
              className={`px-6 py-3 rounded-full border text-sm font-bold transition-all duration-300 ${
                isActive
                  ? 'text-black border-transparent'
                  : 'text-text-secondary border-white/10 hover:text-text-primary hover:bg-white/5'
              }`}
              style={
                isActive
                  ? { backgroundColor: area.color, boxShadow: `0 0 24px ${area.color}55` }
                  : undefined
              }
            >
              {area.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AreaDetail({ area }: { area: AreaDefinition }) {
  const Icon = area.icon;
  const isSoon = area.status === 'soon';

  return (
    <div>
      {/* Encabezado */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-10 md:p-14 mb-12">
        <div
          className="absolute inset-0 z-0 opacity-70"
          style={{
            background: `radial-gradient(circle at 15% 0%, ${area.color}22 0%, transparent 60%)`,
          }}
        />
        <div className="relative z-10">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8"
            style={{
              backgroundColor: `${area.color}20`,
              color: area.color,
              boxShadow: `0 0 30px ${area.color}35`,
            }}
          >
            <Icon className="w-8 h-8" aria-hidden="true" />
          </div>

          <span
            className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-wider mb-6"
            style={{
              backgroundColor: `${area.color}20`,
              color: area.color,
              border: `1px solid ${area.color}40`,
            }}
          >
            {isSoon ? 'PRÓXIMAMENTE' : area.name.toUpperCase()}
          </span>

          <h1 className="text-5xl md:text-7xl font-bold text-text-primary mb-6 leading-[1.02] tracking-tighter">
            {area.name}
          </h1>

          <p
            className="text-lg md:text-xl font-bold mb-6"
            style={{ color: area.color }}
          >
            {area.tagline}
          </p>

          <p className="text-lg md:text-xl text-text-secondary max-w-2xl font-light leading-relaxed">
            {area.description}
          </p>
        </div>
      </div>

      {/* Programas */}
      {area.programs.length > 0 ? (
        <section aria-labelledby="programas-titulo">
          <h2
            id="programas-titulo"
            className="text-3xl md:text-4xl font-bold text-text-primary mb-8 tracking-tight"
          >
            Programas
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {area.programs.map((program) => {
              const soon = program.status === 'soon';
              return (
                <article
                  key={program.title}
                  className="area-card flex flex-col"
                  style={{ borderColor: `${area.color}30` }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full"
                      style={{
                        backgroundColor: soon ? 'rgba(255,255,255,0.06)' : `${area.color}18`,
                        color: soon ? '#a1a1aa' : area.color,
                      }}
                    >
                      {soon ? (
                        <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {soon ? 'Próximamente' : 'Inscripción abierta'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-3 tracking-tight">
                    {program.title}
                  </h3>
                  <p className="text-text-secondary text-sm font-light leading-relaxed flex-1">
                    {program.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="glass-panel rounded-3xl p-10 text-center">
          <Sparkles className="w-8 h-8 mx-auto mb-4" style={{ color: area.color }} aria-hidden="true" />
          <p className="text-text-secondary font-light">
            Estamos preparando los programas de esta disciplina. Vuelve pronto.
          </p>
        </div>
      )}

      {/* CTA */}
      <div className="mt-16 text-center">
        <Link href="/contacto" className="btn-accent rounded-xl inline-flex items-center gap-2">
          Quiero participar <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function ActivityView({
  areas,
  current,
  showTabs = true,
}: {
  areas: AreaDefinition[];
  current: AreaDefinition;
  showTabs?: boolean;
}) {
  return (
    <main className="min-h-screen bg-background relative">
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-text-muted mb-4">
              {showTabs ? 'Actividad' : 'Cultura'}
            </p>
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary tracking-tighter leading-[0.95]">
              {showTabs ? 'Actividad' : 'Cultura'}
            </h1>
            <p className="text-xl text-text-secondary font-light mt-6 max-w-2xl leading-relaxed">
              {showTabs
                ? 'Drones, ajedrez y robótica reunidos en una sola sección. Elige una disciplina para ver sus programas.'
                : 'Arte, encuentros y ciudadanía: la dimensión cultural de PLATAFORMA3.'}
            </p>
          </div>

          {showTabs && <ActivityTabs areas={areas} currentSlug={current.slug} />}

          <AreaDetail area={current} />
        </div>
      </section>
    </main>
  );
}
