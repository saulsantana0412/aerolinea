"use client";

import Link from 'next/link';

/**
 * Tratamiento de imagen con animación de acercamiento al pasar el cursor,
 * compartido por suites, servicios VIP y experiencias (antes cada página
 * tenía su propia versión: una sin animación, otra con zoom de 10s, etc.)
 */
export default function MediaImage({
  imagen,
  href,
  overlayLabel,
  rounded = 'rounded-2xl',
  aspect = 'aspect-[4/3]',
  shadow = 'shadow-soft',
  className = '',
}) {
  const content = (
    <div className={`group relative ${aspect} ${rounded} overflow-hidden border border-brand-border ${shadow} ${className}`}>
      <div
        className={`absolute inset-0 ${imagen} bg-cover bg-center mix-blend-multiply opacity-80 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100`}
      />
      <div className="absolute inset-0 bg-brand-dark/10 transition-colors duration-500 group-hover:bg-transparent" />

      {overlayLabel && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 translate-y-4 whitespace-nowrap rounded-full bg-white/90 px-8 py-3 text-ui font-bold uppercase text-brand-dark opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          {overlayLabel}
        </div>
      )}
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    content
  );
}
