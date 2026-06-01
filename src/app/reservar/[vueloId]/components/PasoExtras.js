"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useReserva } from '../ReservaContext';

export default function PasoExtras() {
  const { extras, setExtras, pasajeros } = useReserva();
  const [servicios, setServicios] = useState([]);

  useEffect(() => {
    const fetchServicios = async () => {
      const { data } = await supabase.from('servicios_extra').select('*').order('precio', { ascending: false });
      if (data) setServicios(data);
    };
    fetchServicios();
  }, []);

  const toggleServicio = (servicio) => {
    const isSelected = extras.find(e => e.id === servicio.id);
    if (isSelected) setExtras(extras.filter(e => e.id !== servicio.id));
    else setExtras([...extras, servicio]);
  };

  return (
    <div className="bg-white p-8 md:p-12 border border-gray-100">
      <div className="mb-10">
        <h2 className="font-serif text-3xl text-black">Inclusiones de Lujo</h2>
        <p className="text-gray-500 mt-2 text-sm">Eleve su experiencia con servicios exclusivos (Opcional).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {servicios.map((servicio) => {
          const isSelected = extras.some(e => e.id === servicio.id);
          const multiplicador = servicio.tipo_cobro === 'Por Pasajero' ? pasajeros.length : 1;
          const precioMostrar = Number(servicio.precio) * multiplicador;

          return (
            <button
              key={servicio.id}
              onClick={() => toggleServicio(servicio)}
              className={`text-left p-8 rounded-none border transition-all duration-500 relative ${
                isSelected 
                  ? 'border-yellow-600 bg-yellow-50/20' 
                  : 'border-gray-200 bg-white hover:border-black'
              }`}
            >
              {/* Checkmark dorado */}
              <div className={`absolute top-6 right-6 w-5 h-5 border rounded-full flex items-center justify-center transition-colors ${isSelected ? 'border-yellow-600 bg-yellow-600 text-white' : 'border-gray-300'}`}>
                {isSelected && <span className="text-xs">✓</span>}
              </div>
              
              <h3 className="font-serif text-xl text-black mb-3 pr-8">{servicio.nombre}</h3>
              <p className="text-[13px] text-gray-500 mb-6 leading-relaxed min-h-[60px]">{servicio.descripcion}</p>
              
              <div className="flex justify-between items-center border-t border-gray-100 pt-5">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{servicio.tipo_cobro}</span>
                <span className={`text-lg font-light ${isSelected ? 'text-yellow-700' : 'text-black'}`}>
                  +${precioMostrar.toLocaleString()}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}