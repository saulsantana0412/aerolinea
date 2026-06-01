"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function MisViajes() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    const fetchReservas = async () => {
      if (user) {
        // Usamos la vista plana que creamos para tener todos los datos del vuelo
        const { data, error } = await supabase
          .from('v_pasajeros_reserva')
          .select('*')
          .eq('usuario_id', user.id)
          .order('fecha_salida', { ascending: false });
          
        if (error) {
          console.error("Error cargando reservas:", error);
        } else if (data) {
          // Agrupamos los pasajeros por PNR para tener 1 sola tarjeta por viaje
          const reservasAgrupadas = data.reduce((acc, curr) => {
            if (!acc[curr.codigo_pnr]) {
              acc[curr.codigo_pnr] = {
                ...curr,
                total_pasajeros: 1
              };
            } else {
              acc[curr.codigo_pnr].total_pasajeros += 1;
            }
            return acc;
          }, {});
          
          setReservas(Object.values(reservasAgrupadas));
        }
      }
      setLoading(false);
    };

    fetchReservas();
  }, [user, authLoading, router]);

  const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  if (authLoading || loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#FAFAFA]">
        <p className="text-[10px] font-bold tracking-[0.3em] text-gray-400 uppercase animate-pulse">Accediendo a su portal privado...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-5xl mx-auto">
        
        <header className="mb-16 border-b border-gray-200 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-3 font-semibold">Portal Privado</div>
            <h1 className="font-serif text-[clamp(32px,5vw,48px)] font-light text-black leading-none tracking-tight">
              Sus <em className="italic text-yellow-600">Itinerarios</em>
            </h1>
          </div>
          <Link href="/rutas" className="text-[10px] tracking-[0.2em] uppercase text-blue-900 border border-blue-900/20 px-6 py-3 rounded-none hover:bg-blue-900 hover:text-white transition-all duration-300 font-bold inline-block text-center">
            + Planear nuevo viaje
          </Link>
        </header>

        {reservas.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="w-16 h-16 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-6 border border-gray-200">
              <span className="text-2xl opacity-50">🎫</span>
            </div>
            <h2 className="font-serif text-2xl text-gray-800 mb-2">Su bitácora está en blanco</h2>
            <p className="text-sm text-gray-500 mb-8 tracking-wide">Aún no tiene itinerarios programados con nosotros.</p>
            <Link href="/rutas" className="text-[11px] tracking-[0.2em] uppercase text-white bg-black px-8 py-4 rounded-none hover:bg-gray-800 transition-colors font-bold">
              Explorar destinos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {reservas.map((reserva) => {
              const isPagada = reserva.estado_reserva === 'Pagada';
              const isCancelada = reserva.estado_reserva === 'Cancelada';
              
              return (
                <div key={reserva.reserva_id} className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-yellow-600/30 transition-all duration-300 overflow-hidden flex flex-col md:flex-row">
                  
                  {/* SECCIÓN IZQUIERDA: PNR Y ESTADO (Ahora más limpio y descriptivo) */}
                  <div className={`p-8 md:w-1/3 flex flex-col justify-center border-b md:border-b-0 md:border-r border-gray-100 relative overflow-hidden ${isPagada ? 'bg-blue-950/5' : ''}`}>
                    <span className="text-[9px] tracking-[0.2em] uppercase text-gray-400 mb-1 font-bold">Localizador</span>
                    <span className="font-sans text-2xl font-black text-blue-950 tracking-widest mb-4">
                      {reserva.codigo_pnr}
                    </span>
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-none text-[9px] tracking-[0.15em] uppercase font-bold w-max border
                      ${isPagada ? 'bg-green-50 text-green-700 border-green-200' : 
                        isCancelada ? 'bg-red-50 text-red-700 border-red-200' : 
                        'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                      {reserva.estado_reserva}
                    </div>
                  </div>

                  {/* SECCIÓN DERECHA: DATOS DEL VUELO REALES */}
                  <div className="p-8 md:w-2/3 flex flex-col justify-between">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                      
                      {/* Ruta Global */}
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <span className="block text-2xl font-light text-black">{reserva.origen_iata}</span>
                        </div>
                        <div className="text-gray-300 text-lg">✈️</div>
                        <div className="text-center">
                          <span className="block text-2xl font-light text-black">{reserva.destino_iata}</span>
                        </div>
                      </div>

                      {/* Info Resumen */}
                      <div className="text-left sm:text-right">
                        <span className="block text-sm font-medium text-gray-800">{formatearFecha(reserva.fecha_salida)}</span>
                        <span className="block text-[10px] tracking-[0.1em] uppercase text-gray-500 mt-1">{reserva.total_pasajeros} Pasajeros • Suite {reserva.codigo_suite}</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-6 border-t border-gray-50 mt-auto">
                      <span className="text-sm font-medium text-black">${Number(reserva.total_reserva).toLocaleString()} <span className="text-[10px] text-gray-400">USD</span></span>
                      
                      <Link href={`/mis-viajes/${reserva.codigo_pnr}`} className="text-[10px] tracking-[0.2em] uppercase text-black hover:text-yellow-600 font-bold flex items-center gap-2 transition-colors">
                        Gestionar Itinerario <span className="transform group-hover:translate-x-1 transition-transform">→</span>
                      </Link>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}