"use client";

import { useEffect, useState } from 'react';
import Badge from '../ui/Badge';
import SuiteCard from '../cards/SuiteCard';
import GridLayout from '../sections/GridLayout';
import { SUITES_CATALOG, obtenerSuitesConMeta } from '@/lib/suites';

export default function SuitesPreview() {
  // Los ids reales viven en la BD; el catálogo local es solo el respaldo
  // inicial mientras carga (y si la BD no responde), para que los enlaces
  // "Descubrir" apunten siempre a la suite correcta.
  const [suites, setSuites] = useState(SUITES_CATALOG);

  useEffect(() => {
    obtenerSuitesConMeta().then(setSuites);
  }, []);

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
        items={suites}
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
