"use client";

import Badge from '../ui/Badge';
import ServiceCard from '../cards/ServiceCard';
import GridLayout from '../sections/GridLayout';
import { PlaneTakeoff, CarFront, UtensilsCrossed, Luggage } from 'lucide-react';

const SERVICIOS_DATA = [
  {
    id: 'helicoptero',
    nombre: 'Traslado en Helicóptero',
    descripcion: 'Vuelo directo a la pista desde el helipuerto urbano.',
    precio: 850,
    tipo_cobro: 'Por Reserva',
    svg: <PlaneTakeoff className="w-6 h-6" strokeWidth={1.5} />
  },
  {
    id: 'chofer',
    nombre: 'Traslado en Chófer',
    descripcion: 'Recogida y traslado en vehículo de lujo (Clase S o similar).',
    precio: 150,
    tipo_cobro: 'Por Reserva',
    svg: <CarFront className="w-6 h-6" strokeWidth={1.5} />
  },
  {
    id: 'michelin',
    nombre: 'Menú Michelin Exclusivo',
    descripcion: 'Selección gastronómica de 5 tiempos preparada por chef privado.',
    precio: 200,
    tipo_cobro: 'Por Pasajero',
    svg: <UtensilsCrossed className="w-6 h-6" strokeWidth={1.5} />
  },
  {
    id: 'equipaje',
    nombre: 'Equipaje Puerta a Puerta',
    descripcion: 'Recogemos tus maletas en casa y te esperan en el hotel.',
    precio: 120,
    tipo_cobro: 'Por Reserva',
    svg: <Luggage className="w-6 h-6" strokeWidth={1.5} />
  }
];

export default function ServiciosPreview() {
  return (
    <section className="px-md lg:px-xl py-2xl bg-brand-bg">
      <div className="mb-16 max-w-2xl">
        <div className="flex items-center gap-4 text-ui uppercase text-brand-goldDark mb-6">
          <span className="block w-8 h-px bg-brand-gold"></span>
          <Badge variant="default">Experiencia VIP</Badge>
        </div>
        <h2 className="font-serif text-h2 font-light text-brand-dark leading-tight">
          Servicios de <em className="italic text-brand-gold">guante blanco</em>
        </h2>
      </div>

      <GridLayout
        items={SERVICIOS_DATA}
        columns="grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
        maxWidth="max-w-6xl"
        renderItem={(servicio) => (
          <ServiceCard
            key={servicio.id}
            {...servicio}
            href={`/servicios-vip#${servicio.id}`}
          />
        )}
      />
    </section>
  );
}
