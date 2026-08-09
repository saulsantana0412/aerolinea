"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext"; // Importamos el contexto
import Button from "@/components/ui/Button";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: '/suites', label: 'SUITES' },
  { href: '/rutas', label: 'RUTAS' },
  { href: '/experiencias', label: 'EXPERIENCIA' },
  { href: '/servicios-vip', label: 'SERVICIOS VIP' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Extraemos los estados directamente del contexto
  const { user, rol, logout: handleLogout } = useAuth();

  // Ocultamos el navbar si estamos en la ruta de login
  if (pathname === '/login') return null;

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  // La opción activa se marca en dorado (goldDark, que sí contrasta sobre
  // blanco para texto pequeño) más un subrayado en oro, el mismo acento
  // que usan los encabezados del sitio.
  const linkClasses = (href) =>
    `relative py-1 transition-all duration-300 ${
      isActive(href) ? 'text-brand-goldDark font-medium' : 'hover:text-brand-dark'
    }`;

  // Subrayado dorado bajo la opción activa. Es una función que devuelve JSX
  // (no un componente): declarar componentes dentro del render reinicia su
  // estado en cada pasada y el linter de React lo rechaza.
  const subrayado = (href) =>
    isActive(href) ? (
      <span className="absolute -bottom-0.5 left-0 block h-px w-full bg-brand-gold" />
    ) : null;

  return (
    <nav className="fixed top-0 w-full min-h-[10vh] z-50 bg-white border-b border-brand-border">
      <div className="mx-auto flex min-h-[10vh] w-full max-w-7xl items-center justify-between px-md md:px-xl">

        {/* Logo */}
        <Link href="/" className="text-xl font-light font-serif tracking-widest italic text-brand-dark">
          Aureum <span className="font-semibold italic font-serif">Sky</span>
        </Link>

        {/* Botón hamburguesa (solo en móviles) */}
        <button
          className="md:hidden text-brand-dark focus:outline-none"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isOpen ? <X className="w-6 h-6" strokeWidth={1.75} /> : <Menu className="w-6 h-6" strokeWidth={1.75} />}
        </button>

        {/* Menú principal (desktop) */}
        <div className="hidden md:flex items-center gap-x-8 text-sm font-sans font-light tracking-widest text-brand-dark/60">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} className={linkClasses(href)}>
              {label}
              {subrayado(href)}
            </Link>
          ))}

          {user && (
            <>
              <Link href="/mis-viajes" aria-current={isActive('/mis-viajes') ? 'page' : undefined} className={linkClasses('/mis-viajes')}>
                MIS ITINERARIOS
                {subrayado('/mis-viajes')}
              </Link>
              <Link href="/perfil" aria-current={isActive('/perfil') ? 'page' : undefined} className={linkClasses('/perfil')}>
                MI PERFIL
                {subrayado('/perfil')}
              </Link>
            </>
          )}

          {/* Control Vuelos movido al final */}
          {rol === 1 && (
            <Button href="/admin/rutas" size="sm">
              Control Vuelos
            </Button>
          )}
        </div>

        {/* Acciones (login/logout) */}
        <div className="hidden md:block">
          {user ? (
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Cerrar Sesión
            </Button>
          ) : (
            <Button variant="secondary" size="sm" href="/login">
              Iniciar Sesión
            </Button>
          )}
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-t border-brand-border shadow-elevated flex flex-col items-center gap-y-4 py-4 md:hidden">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              aria-current={isActive(href) ? 'page' : undefined}
              className={linkClasses(href)}
            >
              {label}
            </Link>
          ))}

          {user && (
            <>
              <Link
                href="/mis-viajes"
                onClick={() => setIsOpen(false)}
                aria-current={isActive('/mis-viajes') ? 'page' : undefined}
                className={linkClasses('/mis-viajes')}
              >
                MIS ITINERARIOS
              </Link>
              <Link
                href="/perfil"
                onClick={() => setIsOpen(false)}
                aria-current={isActive('/perfil') ? 'page' : undefined}
                className={linkClasses('/perfil')}
              >
                MI PERFIL
              </Link>
            </>
          )}

          {rol === 1 && (
            <Button href="/admin/rutas" size="sm" onClick={() => setIsOpen(false)}>
              Control Vuelos
            </Button>
          )}

          {user ? (
            <Button variant="secondary" size="sm" onClick={() => { handleLogout(); setIsOpen(false); }}>
              Cerrar Sesión
            </Button>
          ) : (
            <Button variant="secondary" size="sm" href="/login" onClick={() => setIsOpen(false)}>
              Iniciar Sesión
            </Button>
          )}
        </div>
      )}
    </nav>
  );
}
