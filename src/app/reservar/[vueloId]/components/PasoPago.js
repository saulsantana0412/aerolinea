"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useReserva } from '../ReservaContext';

export default function PasoPago() {
  const { vuelo, suite, pasajeros, extras, subtotal } = useReserva();
  const [procesando, setProcesando] = useState(false);
  const [reservaExitosa, setReservaExitosa] = useState(null);

  const totalFinal = subtotal() * 1.18; // ITBIS

  const handlePagar = async () => {
    setProcesando(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { data: reserva, error: errReserva } = await supabase
        .from('reservas')
        .insert([{ usuario_id: user?.id || null }])
        .select('id, codigo_pnr').single();
      if (errReserva) throw errReserva;

      const { data: reservaSuite, error: errRs } = await supabase
        .from('reservas_suite')
        .insert([{ reserva_id: reserva.id, vuelo_id: vuelo.vuelo_id, suite_id: suite.suite_id, precio_suite: suite.precio_extra }])
        .select('id').single();
      if (errRs) throw errRs;

      for (const p of pasajeros) {
        const { data: pax, error: errPax } = await supabase.from('pasajeros').upsert({
          nombres: p.nombres, apellidos: p.apellidos, pasaporte: p.pasaporte,
          fecha_nacimiento: p.fecha_nacimiento, nacionalidad_id: p.nacionalidad_id || null,
          email_contacto: p.email_contacto || null, telefono_contacto: p.telefono_contacto || null
        }, { onConflict: 'pasaporte' }).select('id').single();
        if (errPax) throw errPax;

        await supabase.from('boletos').insert([{ reserva_suite_id: reservaSuite.id, pasajero_id: pax.id, tarifa_final: vuelo.tarifa_base }]);
      }

      if (extras.length > 0) {
        const payloadExtras = extras.map(e => ({
          reserva_id: reserva.id, servicio_id: e.id, precio_total: e.tipo_cobro === 'Por Pasajero' ? e.precio * pasajeros.length : e.precio
        }));
        await supabase.from('reservas_servicios').insert(payloadExtras);
      }

      await supabase.from('pagos').insert([{ reserva_id: reserva.id, monto: totalFinal, metodo: 'Tarjeta Premium', estado: 'Completado' }]);

      setReservaExitosa(reserva.codigo_pnr);

    } catch (error) {
      alert("Error al procesar emisión segura. Contacte a su asesor.");
    } finally {
      setProcesando(false);
    }
  };

  if (reservaExitosa) {
    return (
      <div className="bg-white p-16 border border-gray-100 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-yellow-600"></div>
        <div className="w-20 h-20 border border-yellow-600 rounded-full flex items-center justify-center mx-auto mb-8 text-yellow-600 text-3xl">✓</div>
        <h2 className="font-serif text-4xl text-black mb-4">Emisión Confirmada</h2>
        <p className="text-gray-500 mb-12">Su habitáculo privado ha sido garantizado y sellado.</p>
        
        <div className="inline-block border border-gray-200 p-8 mb-12 bg-[#FAFAFA]">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">Localizador de Reserva (PNR)</p>
          <p className="font-sans text-5xl font-black text-blue-950 tracking-widest">{reservaExitosa}</p>
        </div>
        
        <p className="text-[13px] text-gray-400">La bitácora oficial ha sido enviada al manifiesto principal.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 md:p-12 border border-gray-100">
      <h2 className="font-serif text-3xl text-black mb-10">Revisión de Cargos</h2>
      
      <div className="space-y-6 mb-10 text-[14px]">
        <div className="flex justify-between border-b border-gray-100 pb-4">
          <span className="text-gray-500">Tarifa de Flota (x{pasajeros.length})</span>
          <span className="font-medium text-black">${Number(vuelo.tarifa_base).toLocaleString()}</span>
        </div>
        <div className="flex justify-between border-b border-gray-100 pb-4">
          <span className="text-gray-500">Upgrade de Habitáculo ({suite.codigo})</span>
          <span className="font-medium text-black">${Number(suite.precio_extra).toLocaleString()}</span>
        </div>
        {extras.map(extra => (
          <div key={extra.id} className="flex justify-between border-b border-gray-100 pb-4 text-yellow-700">
            <span>Servicio VIP: {extra.nombre}</span>
            <span className="font-medium">
              ${(extra.tipo_cobro === 'Por Pasajero' ? extra.precio * pasajeros.length : extra.precio).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-[#FAFAFA] p-8 border border-gray-200 mb-10">
        <div className="flex justify-between text-gray-500 mb-3 text-[14px]">
          <span>Subtotal Operativo</span>
          <span>${subtotal().toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-gray-500 mb-6 text-[14px]">
          <span>Impuestos Gubernamentales (18%)</span>
          <span>${(subtotal() * 0.18).toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-end border-t border-gray-200 pt-6">
          <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400">Total a Debitar</span>
          <span className="font-light text-4xl text-black">${totalFinal.toLocaleString()} <span className="text-sm text-gray-500 tracking-normal font-sans">USD</span></span>
        </div>
      </div>

      <button 
        onClick={handlePagar}
        disabled={procesando}
        className="w-full py-6 rounded-none font-bold text-[11px] tracking-[0.25em] uppercase bg-black text-white hover:bg-gray-900 transition-colors"
      >
        {procesando ? 'Procesando Encriptación...' : 'Autorizar y Emitir Boleto'}
      </button>
    </div>
  );
}