"use client";

import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import Buscador from '@/components/Buscador';
import { useSearchParams } from 'next/navigation';
import FlightCard from '@/components/cards/FlightCard';
import Button from '@/components/ui/Button';
import ArrowLeftIcon from '@/components/icons/ArrowLeftIcon';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

const VUELOS_POR_PAGINA = 5;

function ContenidoRutas() {
  const searchParams = useSearchParams();
  const [vuelos, setVuelos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    const fetchVuelos = async () => {
      setLoading(true);

      const origen = searchParams.get('origen');
      const destino = searchParams.get('destino');
      const fecha = searchParams.get('fecha');
      const suite = searchParams.get('suite');

      try {
        let query = supabase
          .from('v_buscador_vuelos')
          .select('*')
          .eq('estado', 'Programado');

        if (origen && origen !== 'null' && origen !== '') {
          query = query.eq('origen_iata', origen);
        }

        if (destino && destino !== 'null' && destino !== '') {
          query = query.eq('destino_iata', destino);
        }

        if (fecha && fecha !== 'null' && fecha !== '') {
          const inicioDelDia = `${fecha}T00:00:00.000Z`;
          const finDelDia = `${fecha}T23:59:59.999Z`;
          query = query.gte('fecha_salida', inicioDelDia).lte('fecha_salida', finDelDia);
        }

        // Filtro por cabina: buscamos qué vuelos tienen al menos una suite de
        // ese tipo con disponibilidad, y restringimos la consulta principal.
        if (suite && suite !== 'null' && suite !== '') {
          const { data: disponibilidad, error: errDisp } = await supabase
            .from('v_disponibilidad_suites')
            .select('vuelo_id')
            .eq('tipo_suite', suite)
            .neq('estado', 'Ocupada');
          if (errDisp) throw errDisp;

          const vueloIds = [...new Set((disponibilidad || []).map((s) => s.vuelo_id))];
          if (vueloIds.length === 0) {
            setVuelos([]);
            setPagina(1);
            setLoading(false);
            return;
          }
          query = query.in('vuelo_id', vueloIds);
        }

        query = query.order('fecha_salida', { ascending: true });

        const { data, error } = await query;

        if (error) {
          throw error;
        }

        setVuelos(data || []);
        setPagina(1);

      } catch (error) {
        console.error("Error de Supabase:", error.message || error);
        toast.error('No se pudieron aplicar los filtros', { description: 'Intenta de nuevo en unos segundos.' });
      } finally {
        setLoading(false);
      }
    };
    
    fetchVuelos();
  }, [searchParams]);

  const totalPaginas = Math.max(1, Math.ceil(vuelos.length / VUELOS_POR_PAGINA));
  const vuelosPagina = vuelos.slice((pagina - 1) * VUELOS_POR_PAGINA, pagina * VUELOS_POR_PAGINA);

  const irAPagina = (n) => {
    setPagina(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      <div className="bg-white pt-24 pb-12 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-md md:px-xl mb-10 text-center">
          <h1 className="font-serif text-h1 font-light text-brand-dark leading-tight mb-4">
            Seleccione su <em className="italic text-brand-gold">itinerario</em>
          </h1>
          <p className="text-brand-dark/60 text-small tracking-wide">
            Descubra nuestras rutas globales y asegure su habitáculo.
          </p>
        </div>
        <Buscador />
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <p className="text-small tracking-[0.2em] text-brand-dark/65 uppercase font-medium animate-pulse">Consultando disponibilidad...</p>
          </div>
        ) : vuelos.length === 0 ? (
          <div className="text-center py-20 text-brand-dark/60">
            <p className="text-lg mb-2">No se encontraron itinerarios con esos parámetros.</p>
            <p className="text-sm">Por favor, intente ajustar sus fechas o destinos de origen.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {vuelosPagina.map((vuelo) => (
                <FlightCard
                  key={vuelo.vuelo_id}
                  {...vuelo}
                  href={`/reservar/${vuelo.vuelo_id}`}
                />
              ))}
            </div>

            {totalPaginas > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pagina === 1}
                  onClick={() => irAPagina(pagina - 1)}
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" /> Anterior
                </Button>

                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => irAPagina(n)}
                      aria-current={n === pagina ? 'page' : undefined}
                      className={`h-8 w-8 text-small font-medium transition-all duration-300 ${
                        n === pagina
                          ? 'bg-brand-dark text-white'
                          : 'text-brand-dark/65 hover:text-brand-gold'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pagina === totalPaginas}
                  onClick={() => irAPagina(pagina + 1)}
                >
                  Siguiente <ArrowRightIcon className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function BusquedaVuelosPublica() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-brand-dark/60">Cargando buscador...</div>}>
      <ContenidoRutas />
    </Suspense>
  );
}