"use client";

import Button from '../ui/Button';
import Card from '../ui/Card';
import PlaneIcon from '../icons/PlaneIcon';

export default function FlightCard({
  vuelo_id,
  numero_vuelo,
  fabricante,
  modelo,
  fecha_salida,
  fecha_llegada,
  origen_iata,
  destino_iata,
  tarifa_base,
  href = '/'
}) {
  const formatearHora = (isoString) =>
    new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const formatearFecha = (isoString) =>
    new Date(isoString).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <Card hoverable className="flex flex-col items-center gap-6 md:flex-row md:gap-12">
      {/* Información del vuelo */}
      <div className="flex w-full flex-col text-center md:w-1/6 md:text-left">
        <span className="mb-1 text-ui font-bold uppercase text-brand-dark/65">Vuelo</span>
        <span className="font-serif text-xl text-brand-dark">{numero_vuelo}</span>
        <span className="mt-1 text-small text-brand-gold">{fabricante} {modelo}</span>
      </div>

      {/* Horarios y destinos */}
      <div className="flex w-full items-center justify-between gap-4 md:flex-1">
        {/* Salida */}
        <div className="flex-1 text-center md:text-right">
          <span className="mb-1 block text-3xl font-light text-brand-dark">{formatearHora(fecha_salida)}</span>
          <span className="block text-sm font-bold text-brand-dark">{origen_iata}</span>
          <span className="block text-small text-brand-dark/65">{formatearFecha(fecha_salida)}</span>
        </div>

        {/* Línea divisora con avión */}
        <div className="flex flex-1 flex-col items-center px-4">
          <span className="mb-2 w-full whitespace-nowrap text-center text-ui uppercase text-brand-dark/65">Directo</span>
          <div className="relative flex h-px w-full items-center justify-center bg-brand-border">
            <span className="absolute flex items-center bg-white px-2 text-brand-gold">
              <PlaneIcon className="h-4 w-4" color="currentColor" />
            </span>
          </div>
        </div>

        {/* Llegada */}
        <div className="flex-1 text-center md:text-left">
          <span className="mb-1 block text-3xl font-light text-brand-dark">{formatearHora(fecha_llegada)}</span>
          <span className="block text-sm font-bold text-brand-dark">{destino_iata}</span>
          <span className="block text-small text-brand-dark/65">{formatearFecha(fecha_llegada)}</span>
        </div>
      </div>

      {/* Tarifa y botón */}
      <div className="flex w-full flex-col items-center border-t border-brand-border pl-0 pt-6 md:w-1/4 md:items-end md:border-l md:border-t-0 md:pl-8 md:pt-0">
        <span className="mb-1 text-ui uppercase text-brand-dark/65">Tarifa Base</span>
        <span className="mb-4 text-2xl font-light text-brand-dark">
          ${Number(tarifa_base).toLocaleString()} <span className="font-sans text-sm text-brand-dark/65">USD</span>
        </span>

        <Button href={href} variant="secondary" fullWidth>Seleccionar</Button>
      </div>
    </Card>
  );
}
