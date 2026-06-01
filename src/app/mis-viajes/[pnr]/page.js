"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function DetalleItinerario() {
  const { pnr } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [reserva, setReserva] = useState(null);
  const [boletos, setBoletos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [mostrarPago, setMostrarPago] = useState(false);
  const [procesandoPago, setProcesandoPago] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    const fetchDetalles = async () => {
      try {
        const { data, error } = await supabase
          .from('v_pasajeros_reserva')
          .select('*')
          .eq('codigo_pnr', pnr);
          
        if (error) throw error;
        
        if (data && data.length > 0) {
          if (data[0].usuario_id !== user?.id) {
            router.push('/mis-viajes');
            return;
          }

          setReserva({
            id: data[0].reserva_id,
            codigo_pnr: data[0].codigo_pnr,
            estado: data[0].estado_reserva,
            total: data[0].total_reserva
          });
          setBoletos(data);
        } else {
          setReserva(null);
        }
      } catch (error) {
        console.error("Error al cargar detalles:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && pnr) fetchDetalles();
  }, [user, authLoading, pnr, router]);

  const handleProcesarTransaccion = async () => {
    setProcesandoPago(true);
    try {
      const { error: errUpdate } = await supabase.from('reservas').update({ estado: 'Pagada' }).eq('id', reserva.id);
      if (errUpdate) throw errUpdate;
      const { error: errPago } = await supabase.from('pagos').insert([{ reserva_id: reserva.id, monto: reserva.total, metodo: 'Tarjeta Premium', estado: 'Completado' }]);
      if (errPago) throw errPago;
      window.location.reload();
    } catch (error) {
      alert("Error en el pago seguro.");
      setProcesandoPago(false);
    }
  };

  const handleDescargarBoletos = () => window.print();

  const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
  const formatearHora = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute:'2-digit' });

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]"><p className="text-[10px] tracking-[0.3em] uppercase text-gray-400 font-bold animate-pulse">Desencriptando bóveda...</p></div>;
  if (!reserva) return <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA]"><h2 className="font-serif text-2xl">Itinerario no encontrado</h2><button onClick={() => router.push('/mis-viajes')} className="text-[10px] uppercase font-bold text-yellow-600 mt-4">Volver</button></div>;

  const isPagada = reserva.estado === 'Pagada';
  const isPendiente = reserva.estado === 'Pendiente';
  const isCancelada = reserva.estado === 'Cancelada';

  const vueloInfo = boletos.length > 0 ? boletos[0] : null;

  // ==========================
  // VISTA 1: PASARELA DE PAGO
  // ==========================
  if (mostrarPago && isPendiente) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 flex items-center justify-center">
        <div className="max-w-xl w-full">
          <button onClick={() => setMostrarPago(false)} className="mb-8 text-[10px] tracking-[0.2em] uppercase text-gray-400 hover:text-yellow-600 transition-colors font-bold">← Volver al Itinerario</button>
          <div className="bg-white p-8 md:p-12 border border-gray-100 shadow-sm">
            <h2 className="font-serif text-3xl text-black mb-2">Liquidación de Saldo</h2>
            <p className="text-gray-500 text-sm mb-10">Localizador PNR: <span className="font-bold text-black">{reserva.codigo_pnr}</span></p>
            {/* Resumen Finanzas */}
            <div className="bg-[#FAFAFA] p-8 border border-gray-200 mb-10">
              <div className="flex justify-between text-gray-500 mb-3 text-[14px]"><span>Subtotal Operativo</span><span>${(Number(reserva.total) / 1.18).toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
              <div className="flex justify-between text-gray-500 mb-6 text-[14px]"><span>Impuestos (18%)</span><span>${(Number(reserva.total) - (Number(reserva.total) / 1.18)).toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
              <div className="flex justify-between items-end border-t border-gray-200 pt-6"><span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Total a Debitar</span><span className="font-light text-4xl text-black">${Number(reserva.total).toLocaleString()} <span className="text-sm font-sans">USD</span></span></div>
            </div>
            {/* Fake CC Form */}
            <div className="space-y-4 mb-10">
              <div className="relative group"><label className="block text-[9px] uppercase text-gray-400 font-bold mb-2">Nombre en la tarjeta</label><input type="text" className="w-full bg-transparent border-b border-gray-300 pb-2 text-black outline-none focus:border-yellow-600 transition-colors" placeholder="JUAN PEREZ" /></div>
              <div className="relative group pt-2"><label className="block text-[9px] uppercase text-gray-400 font-bold mb-2">Número de tarjeta premium</label><input type="text" className="w-full bg-transparent border-b border-gray-300 pb-2 text-black outline-none focus:border-yellow-600 transition-colors" placeholder="**** **** **** 4242" /></div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="relative group"><label className="block text-[9px] uppercase text-gray-400 font-bold mb-2">Vencimiento</label><input type="text" className="w-full bg-transparent border-b border-gray-300 pb-2 text-black outline-none focus:border-yellow-600" placeholder="MM/AA" /></div>
                <div className="relative group"><label className="block text-[9px] uppercase text-gray-400 font-bold mb-2">CVC</label><input type="password" className="w-full bg-transparent border-b border-gray-300 pb-2 text-black outline-none focus:border-yellow-600" placeholder="***" /></div>
              </div>
            </div>
            <button onClick={handleProcesarTransaccion} disabled={procesandoPago} className="w-full py-6 font-bold text-[11px] tracking-[0.25em] uppercase bg-black text-white hover:bg-gray-900 disabled:bg-gray-400">
              {procesandoPago ? 'Procesando Encriptación...' : 'Pagar y Desbloquear Pases'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ==========================
  // VISTA 2: BÓVEDA NORMAL
  // ==========================
  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24 print:pt-0 print:bg-white print:px-0">
      <div className="max-w-6xl mx-auto">
        
        <button onClick={() => router.push('/mis-viajes')} className="mb-10 text-[10px] tracking-[0.2em] uppercase text-gray-400 hover:text-yellow-600 transition-colors flex items-center gap-2 font-bold print:hidden">← Volver al Portal Privado</button>

        {/* ENCABEZADO Y PNR MÁS DISCRETO */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
          <div className="flex items-center gap-4">
            <span className="text-[10px] tracking-[0.35em] uppercase text-gray-500 font-semibold">Localizador PNR</span>
            <h1 className="font-sans text-3xl md:text-4xl font-black text-blue-950 tracking-widest">{reserva.codigo_pnr}</h1>
            <div className={`px-3 py-1 text-[9px] tracking-[0.2em] uppercase font-bold border ${isPagada ? 'bg-green-50 text-green-700 border-green-200' : isPendiente ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
              {reserva.estado}
            </div>
          </div>
          {isPendiente && <button onClick={() => setMostrarPago(true)} className="bg-blue-950 text-white text-[10px] tracking-[0.2em] uppercase font-bold px-6 py-3 hover:bg-blue-900 animate-pulse">Saldar Cuenta</button>}
        </header>

        {/* TABLERO GLOBAL DEL VUELO (Información centralizada) */}
        {vueloInfo && (
          <div className="bg-blue-950 text-white p-8 md:p-12 mb-12 shadow-lg relative overflow-hidden print:bg-white print:text-black print:border print:border-gray-300 print:shadow-none">
            {/* Decal de fondo */}
            <div className="absolute -right-10 -bottom-20 opacity-5 text-[200px] font-black italic pointer-events-none print:hidden">AUREUM</div>
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
              {/* Origen */}
              <div className="text-center md:text-left flex-1">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-blue-300 font-bold mb-2 print:text-gray-500">Salida / Depart</span>
                <span className="block text-4xl md:text-5xl font-light mb-1">{vueloInfo.origen_iata}</span>
                <span className="block text-xs uppercase tracking-widest text-blue-200 print:text-gray-600">{vueloInfo.origen_ciudad}</span>
                <span className="block text-xl font-serif mt-3 text-yellow-500">{formatearHora(vueloInfo.fecha_salida)}</span>
              </div>

              {/* Conector */}
              <div className="flex flex-col items-center flex-1 px-4">
                <span className="text-[10px] tracking-[0.2em] uppercase text-blue-300 mb-2 font-bold print:text-gray-500">Vuelo {vueloInfo.numero_vuelo}</span>
                <div className="w-full border-t border-dashed border-blue-800 relative print:border-gray-300">
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-yellow-500 text-2xl print:bg-white print:text-black">✈</span>
                </div>
                <span className="text-xs font-medium mt-3 print:text-black">{formatearFecha(vueloInfo.fecha_salida)}</span>
              </div>

              {/* Destino */}
              <div className="text-center md:text-right flex-1">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-blue-300 font-bold mb-2 print:text-gray-500">Llegada / Arrive</span>
                <span className="block text-4xl md:text-5xl font-light mb-1">{vueloInfo.destino_iata}</span>
                <span className="block text-xs uppercase tracking-widest text-blue-200 print:text-gray-600">{vueloInfo.destino_ciudad}</span>
                <span className="block text-xl font-serif mt-3 text-yellow-500">{formatearHora(vueloInfo.fecha_llegada)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start print:block">
          
          <div className="lg:col-span-8 space-y-6 relative print:w-full">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h2 className="font-serif text-2xl text-black">Manifiesto de Pasajeros</h2>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Suite {vueloInfo?.codigo_suite}</span>
            </div>
            
            {isCancelada && <div className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm bg-white/30 rounded-lg print:hidden"><div className="transform -rotate-12 border-4 border-red-500 text-red-500 text-4xl font-black uppercase tracking-widest p-4 opacity-50">Anulado</div></div>}

            {!isPagada && !isCancelada ? (
              <div className="bg-white border border-dashed border-gray-300 p-12 text-center opacity-70 print:hidden">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4 border border-gray-200"><span className="text-2xl grayscale opacity-50">🔒</span></div>
                <h3 className="font-serif text-xl text-black mb-2">Pases Bloqueados</h3>
                <p className="text-sm text-gray-500">Suelde su cuenta para generar los identificadores de embarque.</p>
              </div>
            ) : (
              // BOLETOS SIMPLIFICADOS (Solo la persona y el código QR)
              boletos.map((boleto) => {
                const horaAbordaje = new Date(new Date(boleto.fecha_salida).getTime() - 45 * 60000);

                return (
                  <div key={boleto.boleto_id} className="bg-white border border-gray-200 flex flex-col md:flex-row print:border-black print:mb-4 print:break-inside-avoid shadow-sm hover:shadow-md transition-shadow">
                    
                    {/* Info del Pasajero */}
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6 mb-6">
                        <div>
                          <div className="text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-1">Nombre del Pasajero</div>
                          <div className="font-serif text-2xl text-black uppercase">{boleto.nombres} {boleto.apellidos}</div>
                        </div>
                        <div className="text-left md:text-right">
                          <div className="text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-1">Pasaporte / ID</div>
                          <div className="font-sans text-lg font-bold text-gray-800 tracking-widest">{boleto.pasaporte}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
                        <div>
                          <span className="block text-[8px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-1">Habitáculo</span>
                          <span className="text-lg font-bold text-yellow-600">{boleto.codigo_suite}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-1">Hora de Abordaje</span>
                          <span className="text-lg font-medium text-black">{formatearHora(horaAbordaje)}</span>
                        </div>
                      </div>
                    </div>

                    {/* QR y Control */}
                    <div className="bg-gray-50 p-6 md:p-8 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-gray-300 print:bg-white md:w-56">
                      <div className="w-24 h-24 bg-white border border-gray-200 p-2 shadow-sm flex flex-wrap gap-1 opacity-80 print:border-black mb-3">
                        {[...Array(16)].map((_, i) => <div key={i} className={`w-4 h-4 ${i % 2 === 0 || i % 3 === 0 ? 'bg-black' : 'bg-white'}`}></div>)}
                      </div>
                      <div className="text-[9px] tracking-widest text-gray-400 uppercase font-bold text-center">Boleto #{boleto.boleto_id.toString().padStart(6, '0')}</div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

          {/* RECIBO FINANCIERO */}
          <div className="lg:col-span-4 print:hidden">
            <div className="bg-white p-8 border border-gray-200 shadow-sm">
              <h3 className="font-serif text-xl text-black mb-6 border-b border-gray-100 pb-4">Desglose Financiero</h3>
              <div className="space-y-4 mb-8 text-[13px]">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium text-black">${(Number(reserva.total) / 1.18).toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Impuestos (18%)</span><span className="font-medium text-black">${(Number(reserva.total) - (Number(reserva.total) / 1.18)).toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
              </div>
              <div className="bg-[#FAFAFA] p-6 border border-gray-100 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Total {isPagada ? 'Pagado' : 'Adeudado'}</span>
                  <span className="font-light text-2xl text-black">${Number(reserva.total).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={handleDescargarBoletos} disabled={!isPagada || isCancelada} className={`w-full text-center px-6 py-4 text-[10px] tracking-[0.2em] uppercase font-bold flex justify-center items-center gap-2 transition-colors border ${isPagada && !isCancelada ? 'border-gray-300 text-black hover:bg-gray-50' : 'border-gray-100 text-gray-300 cursor-not-allowed'}`}>
                📄 Descargar Boletos PDF
              </button>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}