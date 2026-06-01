"use client";

import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import Buscador from '@/components/Buscador';
import { useSearchParams } from 'next/navigation';

// Envolvemos el contenido que usa SearchParams en un sub-componente
function ContenidoRutas() {
  const searchParams = useSearchParams();
  const [vuelos, setVuelos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVuelos = async () => {
      setLoading(true);

      const origen = searchParams.get('origen');
      const destino = searchParams.get('destino');
      const fecha = searchParams.get('fecha');

      try {
        // 1. Iniciamos la consulta base
        let query = supabase
          .from('v_buscador_vuelos')
          .select('*')
          .eq('estado', 'Programado');

        // 2. Agregamos filtros SOLO si existen y no están vacíos
        if (origen && origen !== 'null' && origen !== '') {
          // Buscamos por el código IATA (el string, ej: 'SDQ')
          // Asegúrate de que en tu Buscador.js, el value del select sea el código IATA
          query = query.eq('origen_iata', origen);
        }
        
        if (destino && destino !== 'null' && destino !== '') {
          query = query.eq('destino_iata', destino);
        }
        
        if (fecha && fecha !== 'null' && fecha !== '') {
          // Formato ISO estricto para que PostgreSQL no se queje
          const inicioDelDia = `${fecha}T00:00:00.000Z`;
          const finDelDia = `${fecha}T23:59:59.999Z`;
          query = query.gte('fecha_salida', inicioDelDia).lte('fecha_salida', finDelDia);
        }

        

        // 3. Aplicamos el ordenamiento al final
        query = query.order('fecha_salida', { ascending: true });

        // 4. Ejecutamos la consulta final
        const { data, error } = await query;
        
        if (error) {
          throw error; // Lanzamos el error para que el catch lo atrape
        } 
        
        setVuelos(data || []);
        
      } catch (error) {
        // Ahora sí podremos ver en la consola EXACTAMENTE por qué falla Supabase
        console.error("Error de Supabase:", error.message || error);
        alert("Hubo un error al aplicar los filtros. Revisa la consola del navegador.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchVuelos();
  }, [searchParams]); // Se vuelve a ejecutar si cambian los parámetros de la URL

  const formatearHora = (isoString) => new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute:'2-digit' });
  const formatearFecha = (isoString) => new Date(isoString).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      <div className="bg-white pt-24 pb-12 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 mb-10 text-center">
          <h1 className="font-serif text-[clamp(32px,4vw,48px)] font-light text-black leading-tight mb-4">
            Seleccione su <em className="italic text-yellow-600">itinerario</em>
          </h1>
          <p className="text-gray-500 text-sm tracking-wide">
            Descubra nuestras rutas globales y asegure su habitáculo.
          </p>
        </div>
        <Buscador />
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <p className="text-sm tracking-[0.2em] text-gray-400 uppercase font-medium animate-pulse">Consultando disponibilidad...</p>
          </div>
        ) : vuelos.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">No se encontraron itinerarios con esos parámetros.</p>
            <p className="text-sm">Por favor, intente ajustar sus fechas o destinos de origen.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {vuelos.map((vuelo) => (
              <div 
                key={vuelo.vuelo_id} 
                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-yellow-600/30 transition-all duration-300 p-6 flex flex-col md:flex-row items-center gap-6 md:gap-12"
              >
                <div className="w-full md:w-1/6 flex flex-col text-center md:text-left">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1 font-bold">Vuelo</span>
                  <span className="font-serif text-xl text-black">{vuelo.numero_vuelo}</span>
                  <span className="text-xs text-yellow-600 mt-1">{vuelo.fabricante} {vuelo.modelo}</span>
                </div>

                <div className="w-full md:flex-1 flex items-center justify-between gap-4">
                  <div className="text-center md:text-right flex-1">
                    <span className="block text-3xl font-light text-black mb-1">{formatearHora(vuelo.fecha_salida)}</span>
                    <span className="block text-sm font-bold text-gray-800">{vuelo.origen_iata}</span>
                    <span className="block text-xs text-gray-400">{formatearFecha(vuelo.fecha_salida)}</span>
                  </div>

                  <div className="flex flex-col items-center px-4 flex-1">
                    <span className="text-[9px] tracking-widest text-gray-400 uppercase mb-2 text-center w-full whitespace-nowrap">Directo</span>
                    <div className="w-full h-px bg-gray-300 relative flex items-center justify-center">
                      <span className="absolute bg-white px-2 text-yellow-600 text-lg">✈️</span>
                    </div>
                  </div>

                  <div className="text-center md:text-left flex-1">
                    <span className="block text-3xl font-light text-black mb-1">{formatearHora(vuelo.fecha_llegada)}</span>
                    <span className="block text-sm font-bold text-gray-800">{vuelo.destino_iata}</span>
                    <span className="block text-xs text-gray-400">{formatearFecha(vuelo.fecha_llegada)}</span>
                  </div>
                </div>

                <div className="w-full md:w-1/4 flex flex-col items-center md:items-end border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 pl-0 md:pl-8">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Tarifa Base</span>
                  <span className="text-2xl font-light text-black mb-4">
                    ${Number(vuelo.tarifa_base).toLocaleString()} <span className="text-sm text-gray-500 font-sans">USD</span>
                  </span>
                  
                  <Link 
                    href={`/reservar/${vuelo.vuelo_id}`} 
                    className="w-full text-center bg-blue-900 text-white text-[10px] tracking-[0.2em] uppercase px-6 py-4 rounded-lg hover:bg-blue-800 transition-colors font-bold"
                  >
                    Seleccionar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Next.js requiere envolver useSearchParams en un Suspense boundary
export default function BusquedaVuelosPublica() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-gray-500">Cargando buscador...</div>}>
      <ContenidoRutas />
    </Suspense>
  );
}