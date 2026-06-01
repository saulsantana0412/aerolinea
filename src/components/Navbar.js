"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext"; // Importamos el contexto

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  
  // Extraemos los estados directamente del contexto
  const { user, rol, logout:handleLogout } = useAuth();

  // Ocultamos el navbar si estamos en la ruta de login
  if (pathname === '/login') return null;

  return (
    <nav className="fixed top-0 w-full min-h-[10vh] z-50 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-12 xl:px-24">
      
      {/* Logo */}
      <Link href="/" className="text-xl font-light font-serif tracking-widest italic">
        Aureum <span className="font-semibold italic font-serif">Sky</span>
      </Link>

      {/* Botón hamburguesa (solo en móviles) */}
      <button
        className="md:hidden text-gray-800 focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        {/* Icono hamburguesa */}
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Menú principal (desktop) */}
      <div className="hidden md:flex items-center gap-x-8 text-sm font-sans font-light tracking-widest text-gray-600">
        <Link href="/suites" className="hover:text-gray-900 transition">SUITES</Link>
        <Link href="/rutas" className="hover:text-gray-900 transition">RUTAS</Link>
        <Link href="/experiencias" className="hover:text-gray-900 transition">EXPERIENCIA</Link>
        <Link href="/servicios-vip" className="hover:text-gray-900 transition">SERVICIOS VIP</Link>
        
        {user && (
          <Link href="/mis-viajes" className="hover:text-gray-900 transition">
            MIS ITINERARIOS
          </Link>
        )}
        
        {/* Control Vuelos movido al final */}
        {rol === 1 && (
          <Link
            href="/admin/rutas"
            className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-700 transition"
          >
            CONTROL VUELOS
          </Link>
        )}
      </div>

      {/* Acciones (login/logout) */}
      <div className="hidden md:block">
        
        {user ? (
          <button
            onClick={handleLogout}
            className="text-sm px-5 py-1.5 rounded border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition duration-300"
          >
            CERRAR SESIÓN
          </button>
        ) : (
          <Link
            href="/login"
            className="text-sm px-5 py-1.5 rounded border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition duration-300"
          >
            INICIAR SESIÓN
          </Link>
        )}
      </div>

      {/* Menú móvil desplegable */}
      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-t border-gray-200 shadow-md flex flex-col items-center gap-y-4 py-4 md:hidden">
          <Link href="/suites" onClick={() => setIsOpen(false)} className="hover:text-gray-900 transition">SUITES</Link>
          <Link href="/rutas" onClick={() => setIsOpen(false)} className="hover:text-gray-900 transition">RUTAS</Link>
          <Link href="/experiencias" onClick={() => setIsOpen(false)} className="hover:text-gray-900 transition">EXPERIENCIA</Link>
          <Link href="/servicios-vip" onClick={() => setIsOpen(false)} className="hover:text-gray-900 transition">SERVICIOS VIP</Link>
          
          {user && (
            <Link href="/mis-viajes" onClick={() => setIsOpen(false)} className="hover:text-gray-900 transition">
              MIS ITINERARIOS
            </Link>
          )}

          {rol === 1 && (
            <Link
              href="/admin/rutas"
              onClick={() => setIsOpen(false)}
              className="bg-gray-800 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
            >
              Control Vuelos
            </Link>
          )}
          
          {user ? (
            <button
              onClick={() => { handleLogout(); setIsOpen(false); }}
              className="text-sm px-5 py-1.5 rounded border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition duration-300"
            >
              CERRAR SESIÓN
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="text-sm px-5 py-1.5 rounded border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition duration-300"
            >
              INICIAR SESIÓN
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}