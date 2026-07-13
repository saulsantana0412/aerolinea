"use client";

import Card from '../ui/Card';
import IconCircle from '../ui/IconCircle';
import ArrowRightIcon from '../icons/ArrowRightIcon';

export default function ServiceCard({
  id,
  nombre,
  descripcion,
  precio,
  tipo_cobro,
  svg,
  href = '/'
}) {
  return (
    <Card href={href} hoverable className="group flex h-full flex-col">
      <IconCircle isHoverable>{svg}</IconCircle>

      <div className="mb-3 font-serif text-h2 font-light text-brand-dark transition-colors group-hover:text-brand-gold">
        {nombre}
      </div>

      <div className="mb-8 flex-grow text-small leading-relaxed text-brand-dark/60">
        {descripcion}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-brand-border pt-5 font-sans text-small tracking-[0.05em] text-brand-gold">
        <span>
          +${precio} <span className="normal-case tracking-normal text-brand-dark/60">USD ({tipo_cobro})</span>
        </span>
        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </Card>
  );
}
