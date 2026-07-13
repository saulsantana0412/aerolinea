"use client";

import Button from '../ui/Button';
import PlaneIcon from '../icons/PlaneIcon';

export default function CTASection({
  icon,
  title,
  description,
  buttonText,
  buttonHref,
  buttonVariant = 'primary',
  maxWidth = 'max-w-4xl',
  className = ''
}) {
  const showIcon = icon !== null;

  return (
    <div className={`mt-32 ${maxWidth} mx-auto text-center border-t border-brand-border pt-20 ${className}`}>
      {showIcon && (
        <div className="w-16 h-16 mx-auto border border-brand-gold rounded-full flex items-center justify-center mb-8 text-brand-gold">
          {icon || <PlaneIcon className="w-6 h-6" color="currentColor" />}
        </div>
      )}

      {title && (
        <h3 className="font-serif text-h2 font-light text-brand-dark mb-6 leading-tight">
          {title}
        </h3>
      )}

      {description && (
        <p className="text-brand-dark/60 text-small mb-8">
          {description}
        </p>
      )}

      {buttonText && buttonHref && (
        <Button variant={buttonVariant} href={buttonHref}>
          {buttonText}
        </Button>
      )}
    </div>
  );
}
