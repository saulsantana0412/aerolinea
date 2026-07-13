"use client";

import Card from '../ui/Card';
import ArrowRightIcon from '../icons/ArrowRightIcon';

export default function SuiteCard({
  id,
  nombre,
  capacidad,
  precio_extra,
  descripcion,
  href = '/'
}) {
  const [nombrePrincipal, ...nombreSecundarioArr] = nombre.split(' ');
  const nombreSecundario = nombreSecundarioArr.join(' ');

  const renderPrecio = () => {
    const costo = Number(precio_extra);
    if (costo === 0) {
      return <span className="text-small font-medium uppercase tracking-widest text-brand-dark/60">Incluido en tarifa base</span>;
    }
    return (
      <>
        Desde <span className="text-xl font-light tracking-tight text-brand-dark">+${costo.toLocaleString()}</span> USD
      </>
    );
  };

  return (
    <Card
      href={href}
      hoverable
      className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-brand-goldLight/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="absolute right-8 top-8 z-10 flex items-center gap-2 text-ui uppercase text-brand-dark/65 transition-colors group-hover:text-brand-goldDark">
        Descubrir <ArrowRightIcon className="h-3.5 w-3.5" />
      </div>

      <div className="relative z-10 mt-auto">
        <div className="mb-4 flex items-center gap-3 text-ui uppercase text-brand-dark/65">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-brand-border bg-brand-bg text-brand-dark/60">{capacidad}</span>
          {capacidad > 1 ? 'Pasajeros máx.' : 'Uso individual'}
        </div>

        <div className="mb-4 font-serif text-h1 font-light leading-tight text-brand-dark transition-colors group-hover:text-brand-gold">
          {nombrePrincipal}<br />
          <em className="italic text-brand-gold/80">{nombreSecundario}</em>
        </div>

        <div className="mb-8 max-w-sm text-small leading-relaxed text-brand-dark/60">
          {descripcion}
        </div>

        <div className="border-t border-brand-border pt-6 font-sans text-small tracking-[0.05em] text-brand-gold">
          {renderPrecio()}
        </div>
      </div>
    </Card>
  );
}
