import Link from 'next/link';

const navItems = [
  { href: '/', label: 'Inicio' },
  { href: '/actividad', label: 'Actividad' },
  { href: '/cultura', label: 'Cultura' },
  { href: '/plataforma3', label: 'PLATAFORMA3' },
  { href: '/biblioteca', label: 'Biblioteca' },
  { href: '/impacto', label: 'Impacto' },
  { href: '/sostenibilidad', label: 'Sostenibilidad' },
  { href: '/contacto', label: 'Contacto' },
];

const legalItems = [
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/accesibilidad', label: 'Accesibilidad' },
];

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-4 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-6 h-6 rounded-button bg-accent-drones flex items-center justify-center text-black font-heading font-bold">
                P3
              </div>
              <span className="font-heading font-bold text-xl text-text-primary">PLATAFORMA3</span>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed max-w-xs">
              ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico. Integrando
              conocimiento para el desarrollo global.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-6">Sitio</h4>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-text-secondary text-sm hover:text-text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-6">Legal</h4>
            <ul className="space-y-3">
              {legalItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-text-secondary text-sm hover:text-text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-6">Conecta</h4>
            <ul className="space-y-3">
              <li className="text-text-secondary text-sm">
                hello@plataforma3.org
              </li>
              <li className="flex items-center gap-2 text-text-secondary text-sm">
                <span>+1 (555) 000-0000</span>
              </li>
            </ul>
            <div className="flex gap-3 mt-6">
              {['twitter', 'instagram', 'linkedin'].map((platform) => (
                <a
                  key={platform}
                  href={`https://${platform}.com/plataforma3`}
                  className="w-8 h-8 rounded-button bg-surface border border-white/10 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-white/30 transition-colors"
                >
                  {platform.charAt(0).toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-text-muted text-sm">
            © {new Date().getFullYear()} PLATAFORMA3. Todos los derechos reservados.
          </p>
          <p className="text-text-muted text-sm">
            Desarrollado con Next.js 15, Supabase y Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
