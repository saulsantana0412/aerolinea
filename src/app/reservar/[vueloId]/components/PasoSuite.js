"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams } from 'next/navigation';
import { useReserva } from '../ReservaContext';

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

  if (loading) return <div className="h-64 flex items-center justify-center"><p className="text-[10px] tracking-[0.2em] uppercase text-gray-400 font-bold animate-pulse">Obteniendo esquema de flota...</p></div>;

  const maxFilas = Math.max(...suites.map(s => s.posicion_x + (s.alto_ui - 1)), 1);

  const handleSeleccionar = (suite) => {
    if (suite.estado === 'Ocupada') return;
    setSuite(suite.suite_id === suiteSeleccionada?.suite_id ? null : suite);
  };

  return (
    <div className="bg-white p-8 md:p-12 border border-gray-100 flex flex-col items-center">
      
      <div className="text-center mb-12">
        <h2 className="font-serif text-3xl text-black">Esquema del Habitáculo</h2>
        <p className="text-gray-500 mt-2 text-sm">Seleccione su espacio privado. Configuración 1-1.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-8 mb-12 text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">
        <div className="flex items-center gap-2"><div className="w-3 h-3 border border-gray-300"></div> Disponible</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-950"></div> Su Selección</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-100 border border-gray-200"></div> Reservada</div>
      </div>

      <div className="relative bg-[#FAFAFA] border border-gray-200 rounded-t-[120px] rounded-b-xl p-6 pt-32 pb-16 w-full max-w-sm mx-auto shadow-inner">
        {/* Cabina Pilotos */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-16 h-8 border border-gray-300 rounded-t-full opacity-50"></div>

        <div className="grid gap-4 relative z-10" style={{ gridTemplateColumns: '1fr 80px 1fr', gridTemplateRows: `repeat(${maxFilas}, minmax(100px, auto))` }}>
          {suites.map((suite) => {
            const isSelected = suiteSeleccionada?.suite_id === suite.suite_id;
            const isOccupied = suite.estado === 'Ocupada';

            return (
              <button
                key={suite.suite_id}
                onClick={() => handleSeleccionar(suite)}
                disabled={isOccupied}
                style={{ gridColumn: `${suite.posicion_y}`, gridRow: `${suite.posicion_x} / span ${suite.alto_ui}` }}
                className={`relative rounded-none p-4 flex flex-col items-center justify-center transition-all duration-300 border ${
                  isOccupied 
                    ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed' 
                    : isSelected
                      ? 'bg-blue-950 border-blue-950 text-white shadow-lg transform scale-105 z-10'
                      : 'bg-white border-gray-300 text-black hover:border-yellow-600 hover:text-yellow-600'
                }`}
              >
                <span className="font-serif text-2xl mb-1">{suite.codigo}</span>
                <span className={`text-[8px] font-bold uppercase tracking-widest text-center ${isSelected ? 'text-yellow-500' : 'text-gray-400'}`}>
                  {suite.tipo_suite}
                </span>
                {isOccupied && <span className="absolute inset-0 flex items-center justify-center text-xl opacity-30">✕</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}