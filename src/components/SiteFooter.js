"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ENLACES = [
  { href: '/suites', label: 'Suites' },
  { href: '/rutas', label: 'Rutas' },
  { href: '/servicios-vip', label: 'Servicios VIP' },
  { href: '/experiencias', label: 'Experiencia' },
  { href: '/mis-viajes', label: 'Mis Itinerarios' },
];

// Rutas de pantalla completa donde el pie estorba (login ocupa el viewport
// exacto y restablecer es un flujo utilitario).
const RUTAS_SIN_FOOTER = ['/login', '/restablecer'];

export default function SiteFooter() {
  const pathname = usePathname();
  if (RUTAS_SIN_FOOTER.some((ruta) => pathname.startsWith(ruta))) return null;

  return (
    <footer className="border-t border-brand-border bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-md py-14 md:px-xl lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xs">
          <div className="mb-3 font-serif text-h2 font-light text-brand-dark">
            Aureum <em className="italic text-brand-gold">Sky</em>
          </div>
          <p className="text-small leading-relaxed text-brand-dark/60">
            Suites privadas en altitud. El silencio absoluto que merece, en cada ruta del mundo.
          </p>
        </div>

        <nav className="grid grid-cols-2 gap-x-12 gap-y-3 sm:grid-cols-3" aria-label="Enlaces del sitio">
          {ENLACES.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className="text-ui uppercase text-brand-dark/65 transition-colors hover:text-brand-gold"
            >
              {enlace.label}
            </Link>
          ))}
        </nav>

        <div className="text-small text-brand-dark/60">
          <div className="mb-2 text-ui font-bold uppercase text-brand-goldDark">Concierge 24/7</div>
          <p>concierge@aureumsky.com</p>
          <p>+1 (809) 555-0180</p>
        </div>
      </div>

      <div className="border-t border-brand-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-md py-5 text-ui uppercase text-brand-dark/40 sm:flex-row md:px-xl">
          <span>© 2026 Aureum Sky. Todos los derechos reservados.</span>
          <span>Sitio de demostración académica</span>
        </div>
      </div>
    </footer>
  );
}
