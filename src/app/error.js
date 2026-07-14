"use client"; // Los límites de error deben ser componentes de cliente

import { useEffect } from 'react';
import Button from '@/components/ui/Button';

// En esta versión de Next.js el límite de error recibe `unstable_retry`
// (en versiones anteriores se llamaba `reset`).
export default function Error({ error, unstable_retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center bg-brand-bg px-md text-center">
      <div className="mb-6 flex items-center gap-4 text-ui uppercase text-brand-goldDark">
        <span className="block h-px w-8 bg-brand-gold" />
        Turbulencia inesperada
        <span className="block h-px w-8 bg-brand-gold" />
      </div>

      <h1 className="mb-4 font-serif text-h1 font-light leading-tight text-brand-dark">
        Algo no salió <em className="italic text-brand-gold">según el plan</em>
      </h1>

      <p className="mb-12 max-w-md text-body leading-relaxed text-brand-dark/60">
        Ocurrió un error al procesar su solicitud. Puede reintentar la
        operación o volver a un espacio seguro.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row">
        <Button variant="primary" onClick={() => unstable_retry()}>
          Reintentar
        </Button>
        <Button href="/" variant="secondary">
          Volver al inicio
        </Button>
      </div>
    </main>
  );
}
