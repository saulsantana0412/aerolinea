"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ReservaProvider, useReserva } from './ReservaContext';

import PasoSuite from './components/PasoSuite';
import PasoPasajeros from './components/PasoPasajeros';
import PasoExtras from './components/PasoExtras';
import PasoPago from './components/PasoPago';

const PASOS = [
  { id: 1, titulo: 'Habitáculo' },
  { id: 2, titulo: 'Manifiesto' },
  { id: 3, titulo: 'Inclusiones' },
  { id: 4, titulo: 'Emisión' }
];

function AsistenteReserva() {
  const { vueloId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth(); 
  
  const [pasoActual, setPasoActual] = useState(1);
  const [loading, setLoading] = useState(true);

  const { vuelo, setVuelo, suite, pasajeros, subtotal } = useReserva();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login'); 
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchVuelo = async () => {
      const { data } = await supabase.from('v_buscador_vuelos').select('*').eq('vuelo_id', vueloId).single();
      if (data) setVuelo(data);
      setLoading(false);
    };
    if (vueloId) fetchVuelo();
  }, [vueloId, setVuelo]);

  const avanzarPaso = () => setPasoActual((prev) => Math.min(prev + 1, PASOS.length));
  const retrocederPaso = () => setPasoActual((prev) => Math.max(prev - 1, 1));

  const puedeAvanzar = () => {
    if (pasoActual === 1) return suite !== null;
    if (pasoActual === 2) {
      return pasajeros.every(p => p.nombres.trim() && p.apellidos.trim() && p.pasaporte.trim() && p.nacionalidad_id);
    }
    return true; 
  };

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-gray-400 font-bold animate-pulse">Preparando entorno seguro...</p>
      </div>
    );
  }

  if (!vuelo) return <p className="text-center mt-20 text-red-500 font-serif text-2xl">Itinerario no encontrado.</p>;

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        
        {/* ENCABEZADO Y STEPPER PREMIUM */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-200 pb-8 gap-8">
          <div>
            <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-3 font-semibold">Proceso de Emisión</div>
            <h1 className="font-serif text-[clamp(32px,4vw,42px)] font-light text-black leading-none tracking-tight">
              Asegure su <em className="italic text-yellow-600">itinerario</em>
            </h1>
          </div>

          {/* Stepper Minimalista */}
          <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {PASOS.map((paso, index) => {
              const completado = paso.id < pasoActual;
              const activo = paso.id === pasoActual;
              return (
                <div key={paso.id} className="flex items-center gap-3">
                  <div className={`flex flex-col ${activo ? 'opacity-100' : 'opacity-40'}`}>
                    <span className={`text-[9px] tracking-[0.2em] font-bold uppercase mb-1 ${activo ? 'text-yellow-600' : 'text-gray-400'}`}>Paso 0{paso.id}</span>
                    <span className={`text-sm font-serif ${activo ? 'text-black' : 'text-gray-500'}`}>{paso.titulo}</span>
                  </div>
                  {index < PASOS.length - 1 && <div className="w-8 h-px bg-gray-300 ml-2"></div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* LAYOUT PRINCIPAL: FORMULARIO + RECIBO */}
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Lado Izquierdo: Formularios Dinámicos */}
          <div className="w-full lg:w-2/3 min-h-[400px]">
            {pasoActual === 1 && <PasoSuite />}
            {pasoActual === 2 && <PasoPasajeros />}
            {pasoActual === 3 && <PasoExtras />}
            {pasoActual === 4 && <PasoPago />}
          </div>

          {/* Lado Derecho: Recibo / Resumen Financiero (Sticky) */}
          <div className="w-full lg:w-1/3 sticky top-24">
            <div className="bg-white p-8 rounded-none border border-gray-200 shadow-sm relative">
              {/* Decoración superior tipo ticket */}
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-950"></div>
              
              <h3 className="font-serif text-2xl text-black mb-6">Detalle Operativo</h3>
              
              <div className="mb-8 space-y-4 text-sm text-gray-600 border-b border-gray-100 pb-8">
                <div className="flex justify-between items-center"><span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Vuelo</span><span className="font-serif text-lg text-black">{vuelo.numero_vuelo}</span></div>
                <div className="flex justify-between items-center"><span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Ruta</span><span className="font-medium">{vuelo.origen_iata} — {vuelo.destino_iata}</span></div>
                <div className="flex justify-between items-center"><span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Salida</span><span className="font-medium">{new Date(vuelo.fecha_salida).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric'})}</span></div>
              </div>

              {/* Cálculos Dinámicos */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tarifa Base</span>
                  <span className="font-medium text-black">${Number(vuelo.tarifa_base).toLocaleString()}</span>
                </div>
                {suite && (
                  <div className="flex justify-between text-sm text-yellow-700">
                    <span>Suite {suite.codigo}</span>
                    <span>+${Number(suite.precio_extra).toLocaleString()}</span>
                  </div>
                )}
                
                <div className="flex justify-between items-end mt-4 pt-6 border-t border-gray-100">
                  <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Subtotal Estimado</span>
                  <span className="font-light text-3xl text-black">${subtotal().toLocaleString()} <span className="text-[10px] text-gray-500 font-sans tracking-normal">USD</span></span>
                </div>
              </div>

              {/* Controles de Navegación */}
              {pasoActual < PASOS.length && (
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                  {pasoActual > 1 && (
                    <button onClick={retrocederPaso} className="w-full sm:w-1/3 py-4 text-[10px] tracking-[0.2em] uppercase font-bold text-gray-500 hover:text-black border border-gray-200 transition-colors">
                      Atrás
                    </button>
                  )}
                  <button 
                    onClick={avanzarPaso} 
                    disabled={!puedeAvanzar()}
                    className={`flex-1 py-4 text-[10px] tracking-[0.2em] uppercase font-bold transition-all ${
                      puedeAvanzar() ? 'bg-blue-950 text-white hover:bg-blue-900 shadow-md' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Continuar →
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function PaginaReservaOrquestador() {
  return (
    <ReservaProvider>
      <AsistenteReserva />
    </ReservaProvider>
  );
}