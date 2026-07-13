"use client";

import { forwardRef } from 'react';
import Link from 'next/link';

const SIZES = {
  sm: 'text-[10px] py-sm px-md',
  md: 'text-ui py-md px-lg',
  lg: 'text-ui py-md px-xl',
};

function variantClasses(variant, { isSelected, disabled }) {
  switch (variant) {
    case 'secondary':
      return 'border border-brand-dark bg-transparent text-brand-dark hover:border-brand-gold hover:text-brand-gold';

    case 'ghost':
      return 'bg-transparent text-brand-dark/60 hover:text-brand-gold';

    // Asiento / mapa de habitáculo (PasoSuite)
    case 'seat':
      if (disabled) {
        return 'relative flex flex-col items-center justify-center p-md border border-brand-border bg-brand-goldLight/20 text-brand-dark/30 cursor-not-allowed';
      }
      if (isSelected) {
        return 'relative flex flex-col items-center justify-center p-md border border-brand-dark bg-brand-dark text-white shadow-elevated scale-105 z-10';
      }
      return 'relative flex flex-col items-center justify-center p-md border border-brand-border bg-white text-brand-dark hover:border-brand-gold hover:text-brand-gold';

    // Tarjeta seleccionable (PasoExtras)
    case 'card':
      return isSelected
        ? 'relative text-left p-lg border border-brand-gold bg-brand-goldLight/40 shadow-soft'
        : 'relative text-left p-lg border border-brand-border bg-white hover:border-brand-dark';

    case 'primary':
    default:
      return 'bg-brand-dark text-white hover:bg-brand-gold hover:text-brand-dark';
  }
}

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    isSelected = false,
    isLoading = false,
    loadingText,
    disabled = false,
    href,
    className = '',
    children,
    ...props
  },
  ref
) {
  const isTextVariant = variant === 'primary' || variant === 'secondary' || variant === 'ghost';

  const classes = [
    'rounded-none transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50',
    isTextVariant && 'inline-flex items-center justify-center gap-sm font-sans font-bold uppercase',
    isTextVariant && SIZES[size],
    variantClasses(variant, { isSelected, disabled }),
    fullWidth && 'w-full',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = isTextVariant && isLoading ? loadingText || 'Procesando...' : children;

  if (href && !disabled && !isLoading) {
    return (
      <Link ref={ref} href={href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      aria-pressed={variant === 'seat' || variant === 'card' ? isSelected : undefined}
      className={classes}
      {...props}
    >
      {content}
    </button>
  );
});

export default Button;
