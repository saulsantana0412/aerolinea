"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useReserva } from '../ReservaContext';

export default function PasoPasajeros() {
  const { suite, pasajeros, setPasajeros } = useReserva();
  const [paises, setPaises] = useState([]);

  useEffect(() => {
    const fetchPaises = async () => {
      const { data } = await supabase.from('paises').select('*').order('nombre');
      if (data) setPaises(data);
    };
    fetchPaises();

    if (pasajeros.length !== suite.capacidad) {
      const iniciales = Array.from({ length: suite.capacidad }, () => ({
        nombres: '', apellidos: '', pasaporte: '', fecha_nacimiento: '', 
        nacionalidad_id: '', email_contacto: '', telefono_contacto: ''
      }));
      setPasajeros(iniciales);
    }
  }, [suite, pasajeros.length, setPasajeros]);

  const handleChange = (index, field, value) => {
    const nuevos = [...pasajeros];
    nuevos[index][field] = value;
    setPasajeros(nuevos);
  };

  return (
    <div className="bg-white p-8 md:p-12 border border-gray-100">
      <div className="mb-10">
        <h2 className="font-serif text-3xl text-black">Manifiesto Oficial</h2>
        <p className="text-gray-500 mt-2 text-sm">Detalles de identidad para la Suite {suite.codigo}.</p>
      </div>

      <div className="space-y-12">
        {pasajeros.map((pasajero, index) => (
          <div key={index} className="pt-8 border-t border-gray-100 first:border-0 first:pt-0">
            <h3 className="text-[10px] tracking-[0.3em] uppercase text-yellow-600 font-bold mb-6">
              Viajero 0{index + 1} {index === 0 && "— Titular de Reserva"}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
              <div className="relative group">
                <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Nombres según Pasaporte</label>
                <input type="text" value={pasajero.nombres} onChange={(e) => handleChange(index, 'nombres', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" />
              </div>
              <div className="relative group">
                <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Apellidos</label>
                <input type="text" value={pasajero.apellidos} onChange={(e) => handleChange(index, 'apellidos', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" />
              </div>
              <div className="relative group">
                <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">No. de Pasaporte</label>
                <input type="text" value={pasajero.pasaporte} onChange={(e) => handleChange(index, 'pasaporte', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors uppercase" />
              </div>
              <div className="relative group">
                <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Fecha de Nacimiento</label>
                <input type="date" value={pasajero.fecha_nacimiento} onChange={(e) => handleChange(index, 'fecha_nacimiento', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors uppercase" />
              </div>
              <div className="md:col-span-2 relative group">
                <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Nacionalidad</label>
                <select value={pasajero.nacionalidad_id} onChange={(e) => handleChange(index, 'nacionalidad_id', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors cursor-pointer">
                  <option value="">Seleccione país emisor...</option>
                  {paises.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              
              {index === 0 && (
                <>
                  <div className="relative group">
                    <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Correo Electrónico (Contacto)</label>
                    <input type="email" value={pasajero.email_contacto} onChange={(e) => handleChange(index, 'email_contacto', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" />
                  </div>
                  <div className="relative group">
                    <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Teléfono (WhatsApp)</label>
                    <input type="tel" value={pasajero.telefono_contacto} onChange={(e) => handleChange(index, 'telefono_contacto', e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}