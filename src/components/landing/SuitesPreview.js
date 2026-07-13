"use client";

import Badge from '../ui/Badge';
import SuiteCard from '../cards/SuiteCard';
import GridLayout from '../sections/GridLayout';

const SUITES_DATA = [
  { id: '1', nombre: 'First Class Residence', capacidad: 2, precio_extra: 800, descripcion: "Una habitación privada completa con cama doble, sala de estar independiente, ducha en vuelo y servicio de mayordomo dedicado." },
  { id: '2', nombre: 'Family Suite', capacidad: 4, precio_extra: 400, descripcion: "Íntima y cálida. Diseñada para compartir cada momento de la travesía con quien más quieres en un espacio sin interrupciones." },
  { id: '3', nombre: 'Honeymoon Suite', capacidad: 2, precio_extra: 250, descripcion: "Íntima y cálida. Diseñada para compartir cada momento de la travesía con quien más quieres en un espacio sin interrupciones." },
  { id: '4', nombre: 'Vertical Sleeper Pod', capacidad: 1, precio_extra: 150, descripcion: "Precisión minimalista para el viajero que valora el silencio, el descanso profundo y el rendimiento máximo al aterrizar." },
  { id: '5', nombre: 'Single Pod', capacidad: 1, precio_extra: 0, descripcion: "Precisión minimalista para el viajero que valora el silencio, el descanso profundo y el rendimiento máximo al aterrizar." },
];

export default function SuitesPreview() {
  return (
    <section className="px-md lg:px-xl py-2xl bg-brand-bg">
      <div className="mb-16 max-w-2xl">
        <div className="flex items-center gap-4 text-ui uppercase text-brand-goldDark mb-6">
          <span className="block w-8 h-px bg-brand-gold"></span>
          <Badge>Colección de Suites</Badge>
        </div>
        <h2 className="font-serif text-h1 font-light text-brand-dark leading-tight">
          Cada espacio,<br />un <em className="italic text-brand-gold">santuario en las nubes</em>
        </h2>
      </div>

      <GridLayout 
        items={SUITES_DATA}
        columns="grid-cols-1 md:grid-cols-2 lg:grid-cols-6"
        maxWidth="max-w-6xl"
        gap="gap-6"
        className="max-w-6xl"
        renderItem={(suite, index) => {
          const gridClass = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
          return (
            <div key={suite.id} className={gridClass}>
              <SuiteCard 
                {...suite}
                href={`/suites/${suite.id}`}
              />
            </div>
          );
        }}
      />
    </section>
  );
}