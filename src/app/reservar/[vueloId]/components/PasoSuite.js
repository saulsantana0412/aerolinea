"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams } from 'next/navigation';
import { useReserva } from '../ReservaContext';
import Button from '@/components/ui/Button';
import LoadingState from '@/components/ui/LoadingState';
import CloseIcon from '@/components/icons/CloseIcon';
import { Users } from 'lucide-react';
import { SUITES_CATALOG } from '@/lib/suites';

export default function PasoSuite() {
  const { vueloId } = useParams();
  const { suite: suiteSeleccionada, setSuite } = useReserva();
  const [suites, setSuites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuites = async () => {
      const { data } = await supabase.from('v_disponibilidad_suites').select('*').eq('vuelo_id', vueloId);
      if (data) setSuites(data);
      setLoading(false);
    };
    if (vueloId) fetchSuites();
  }, [vueloId]);

  if (loading) {
    return <LoadingState message="Obteniendo esquema de flota..." fullHeight={false} />;
  }

  const maxFilas = Math.max(...suites.map((s) => s.posicion_x + (s.alto_ui - 1)), 1);

  const handleSeleccionar = (suite) => {
    if (suite.estado === 'Ocupada') return;
    setSuite(suite.suite_id === suiteSeleccionada?.suite_id ? null : suite);
  };

  return (
    <div className="flex flex-col items-center border border-brand-border bg-white p-8 md:p-xl">
      <div className="mb-12 text-center">
        <h2 className="font-serif text-h2 text-brand-dark">Esquema del Habitáculo</h2>
        <p className="mt-2 text-small text-brand-dark/60">Seleccione su espacio privado. Configuración 1-1.</p>
      </div>

      <div className="mb-12 flex flex-wrap justify-center gap-8 text-ui font-bold uppercase tracking-[0.2em] text-brand-dark/65">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 border border-brand-border" /> Disponible
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 bg-brand-dark" /> Su Selección
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 border border-brand-border bg-brand-goldLight/30" /> Reservada
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-sm rounded-b-xl rounded-t-[120px] border border-brand-border bg-brand-bg p-6 pb-16 pt-32 shadow-soft">
        {/* Cabina Pilotos */}
        <div className="absolute left-1/2 top-8 h-8 w-16 -translate-x-1/2 rounded-t-full border border-brand-border opacity-50" />

        <div
          className="relative z-10 grid gap-4"
          style={{
            gridTemplateColumns: '1fr 80px 1fr',
            gridTemplateRows: `repeat(${maxFilas}, minmax(100px, auto))`,
          }}
        >
          {suites.map((suite) => {
            const isSelected = suiteSeleccionada?.suite_id === suite.suite_id;
            const isOccupied = suite.estado === 'Ocupada';
            const capacidad = SUITES_CATALOG.find((s) => s.nombre === suite.tipo_suite)?.capacidad;

            return (
              <Button
                key={suite.suite_id}
                variant="seat"
                isSelected={isSelected}
                disabled={isOccupied}
                onClick={() => handleSeleccionar(suite)}
                aria-label={`Suite ${suite.codigo}, ${suite.tipo_suite}, ${isOccupied ? 'ocupada' : isSelected ? 'seleccionada' : 'disponible'}`}
                style={{ gridColumn: `${suite.posicion_y}`, gridRow: `${suite.posicion_x} / span ${suite.alto_ui}` }}
              >
                <span className="mb-1 font-serif text-2xl">{suite.codigo}</span>
                <span
                  className={`text-center text-ui font-bold uppercase ${
                    isSelected ? 'text-brand-goldLight' : 'text-brand-dark/65'
                  }`}
                >
                  {suite.tipo_suite}
                </span>
                {capacidad && (
                  <span
                    className={`mt-1 flex items-center gap-1 text-ui font-bold ${
                      isSelected ? 'text-brand-goldLight' : 'text-brand-dark/65'
                    }`}
                  >
                    <Users className="h-3 w-3" strokeWidth={1.75} /> {capacidad}
                  </span>
                )}
                {isOccupied && (
                  <span className="absolute inset-0 flex items-center justify-center opacity-30">
                    <CloseIcon className="h-5 w-5" />
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
