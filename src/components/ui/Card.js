"use client";

import Link from 'next/link';

const PADDING = {
  none: '',
  sm: 'p-md',
  md: 'p-lg',
  lg: 'p-xl',
};

/**
 * Envoltorio base para todas las tarjetas del sitio (vuelos, reservas,
 * servicios, suites, paneles de formulario). Centraliza borde/sombra/
 * radio para que una tarjeta se vea igual en cualquier página; las
 * variantes visuales de cada tipo de contenido van por dentro (children).
 */
export default function Card({
  href,
  padding = 'md',
  hoverable = false,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'rounded-none border border-brand-border bg-white shadow-soft',
    PADDING[padding],
    hoverable &&
      'transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold/40 hover:shadow-elevated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <Link href={href} className={`block ${classes}`} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
