"use client";

import Link from 'next/link';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import PlaneIcon from '../icons/PlaneIcon';
import ArrowRightIcon from '../icons/ArrowRightIcon';

export default function ReservationCard({
  localizador,
  estado,
  origen,
  destino,
  fecha,
  pasajeros,
  suite,
  total,
  detailsHref,
  isPaid = false,
  diasRestantes,
}) {
  return (
    <Card hoverable padding="none" className="group flex flex-col overflow-hidden md:flex-row">
      {/* Sección izquierda: PNR y Estado */}
      <div className={`relative flex flex-col justify-center overflow-hidden border-b p-lg md:w-1/3 md:border-b-0 md:border-r border-brand-border ${isPaid ? 'bg-brand-dark/5' : ''}`}>
        <span className="mb-1 text-ui font-bold uppercase text-brand-dark/65">Localizador</span>
        <span className="mb-4 font-sans text-2xl font-black tracking-widest text-brand-dark">
          {localizador}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={estado} className="w-max" />
          {typeof diasRestantes === 'number' && diasRestantes >= 0 && (
            <span className="inline-flex w-max items-center rounded-none border border-brand-dark/20 px-3 py-1.5 text-ui font-bold uppercase text-brand-dark/70">
              {diasRestantes === 0 ? 'Sale hoy' : diasRestantes === 1 ? 'Sale mañana' : `Sale en ${diasRestantes} días`}
            </span>
          )}
        </div>
      </div>

      {/* Sección derecha: Datos del vuelo */}
      <div className="flex flex-col justify-between p-lg md:w-2/3">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          {/* Ruta Global */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <span className="block text-2xl font-light text-brand-dark">{origen}</span>
            </div>
            <PlaneIcon className="h-4 w-4 text-brand-dark/20" color="currentColor" />
            <div className="text-center">
              <span className="block text-2xl font-light text-brand-dark">{destino}</span>
            </div>
          </div>

          {/* Info Resumen */}
          <div className="text-left sm:text-right">
            <span className="block text-sm font-medium text-brand-dark">{fecha}</span>
            <span className="mt-1 block text-ui uppercase text-brand-dark/65">{pasajeros} Pasajeros • Suite {suite}</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-brand-border pt-6">
          <span className="text-sm font-medium text-brand-dark">{total} <span className="text-ui text-brand-dark/65">USD</span></span>

          {detailsHref && (
            <Link href={detailsHref} className="flex items-center gap-2 text-ui font-bold uppercase text-brand-dark transition-all duration-300 hover:text-brand-goldDark">
              Gestionar Itinerario <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
