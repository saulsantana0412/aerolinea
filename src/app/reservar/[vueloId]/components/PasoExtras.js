"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useReserva } from '../ReservaContext';
import Button from '@/components/ui/Button';
import CheckIcon from '@/components/icons/CheckIcon';
import { formatMoney } from '@/lib/format';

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
    const isSelected = extras.find((e) => e.id === servicio.id);
    if (isSelected) setExtras(extras.filter((e) => e.id !== servicio.id));
    else setExtras([...extras, servicio]);
  };

  return (
    <div className="border border-brand-border bg-white p-8 md:p-xl">
      <div className="mb-10">
        <h2 className="font-serif text-h2 text-brand-dark">Inclusiones de Lujo</h2>
        <p className="mt-2 text-small text-brand-dark/60">Eleve su experiencia con servicios exclusivos (Opcional).</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {servicios.map((servicio) => {
          const isSelected = extras.some((e) => e.id === servicio.id);
          const multiplicador = servicio.tipo_cobro === 'Por Pasajero' ? pasajeros.length : 1;
          const precioMostrar = Number(servicio.precio) * multiplicador;

          return (
            <Button key={servicio.id} variant="card" isSelected={isSelected} onClick={() => toggleServicio(servicio)}>
              {/* Checkmark dorado */}
              <div
                className={`absolute right-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                  isSelected ? 'border-brand-gold bg-brand-gold text-white' : 'border-brand-border'
                }`}
              >
                {isSelected && <CheckIcon className="h-3 w-3" />}
              </div>

              <h3 className="mb-3 pr-8 font-serif text-xl text-brand-dark">{servicio.nombre}</h3>
              <p className="mb-6 min-h-[60px] text-small leading-relaxed text-brand-dark/60">{servicio.descripcion}</p>

              <div className="flex items-center justify-between border-t border-brand-border pt-5">
                <span className="text-ui font-bold uppercase tracking-widest text-brand-dark/65">
                  {servicio.tipo_cobro}
                </span>
                <span className={`text-lg font-light ${isSelected ? 'text-brand-gold' : 'text-brand-dark'}`}>
                  +${formatMoney(precioMostrar)}
                </span>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
