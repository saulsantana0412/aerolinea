"use client";

import Badge from '../ui/Badge';

export default function SectionHeader({ 
  badge, 
  title, 
  subtitle, 
  description, 
  align = 'center',
  maxWidth = 'max-w-4xl',
  className = '' 
}) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];

  return (
    <div className={`${maxWidth} mx-auto mb-24 ${alignClass} ${className}`}>
      {badge && (
        <div className="mb-6 flex items-center justify-center">
          <Badge>{badge}</Badge>
        </div>
      )}
      
      {title && (
        <h2 className="font-serif text-h1 font-light text-brand-dark leading-tight mb-6">
          {title}
          {subtitle && <em className="italic text-brand-gold block">{subtitle}</em>}
        </h2>
      )}

      {description && (
        <p className="text-brand-dark/60 max-w-2xl mx-auto text-body leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
