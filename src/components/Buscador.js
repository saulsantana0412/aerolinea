"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Buscador() {
  const router = useRouter();
  const [destinos, setDestinos] = useState([]);
  const [tiposSuite, setTiposSuite] = useState([]);
  const [busqueda, setBusqueda] = useState({ origen: '', destino: '', fecha: '', suite: '' });

  useEffect(() => {
    const fetchData = async () => {
      const { data: dataDestinos } = await supabase.from('aeropuertos').select('id, codigo_iata, nombre');
      if (dataDestinos) setDestinos(dataDestinos);

      const { data: dataSuites } = await supabase.from('tipos_suite').select('id, nombre');
      if (dataSuites) setTiposSuite(dataSuites);
    };
    fetchData();
  }, []);

  const handleBuscar = (e) => {
    e.preventDefault();
    
    // Creamos los parámetros de URL solo con los campos que el usuario llenó
    const params = new URLSearchParams();
    if (busqueda.origen) params.append('origen', busqueda.origen);
    if (busqueda.destino) params.append('destino', busqueda.destino);
    if (busqueda.fecha) params.append('fecha', busqueda.fecha);
    if (busqueda.suite) params.append('suite', busqueda.suite);

    const queryString = params.toString();
    
    // Redirigimos a la página de rutas con o sin parámetros
    router.push(queryString ? `/rutas?${queryString}` : '/rutas');
  };

  return (
    <div className="bg-white border-y border-yellow-600 w-full shadow-sm">
      <form onSubmit={handleBuscar} className="flex flex-col md:flex-row w-full max-w-7xl mx-auto">
        
        {/* Origen (Sin required, opción por defecto vacía) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-yellow-600/30 hover:bg-gray-50 transition-colors">
          <label className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-1 font-bold cursor-pointer">Origen</label>
          <select value={busqueda.origen} onChange={(e) => setBusqueda({...busqueda, origen: e.target.value})} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Origen</option>
            {destinos.map(d => (
              // Cambiamos d.id por d.codigo_iata
              <option key={d.id} value={d.codigo_iata}>{d.codigo_iata} - {d.nombre}</option>
            ))}
          </select>
        </div>

        {/* Destino (Sin required, opción por defecto vacía) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-yellow-600/30 hover:bg-gray-50 transition-colors">
          <label className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-1 font-bold cursor-pointer">Destino</label>
          <select value={busqueda.destino} onChange={(e) => setBusqueda({...busqueda, destino: e.target.value})} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Destino</option>
            {destinos.map(d => (
              // Cambiamos d.id por d.codigo_iata
              <option key={d.id} value={d.codigo_iata}>{d.codigo_iata} - {d.nombre}</option>
            ))}
          </select>
        </div>

        {/* Fecha (Sin required) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-yellow-600/30 hover:bg-gray-50 transition-colors">
          <label className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-1 font-bold cursor-pointer">Fecha</label>
          <input type="date" value={busqueda.fecha} onChange={(e) => setBusqueda({...busqueda, fecha: e.target.value})} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none font-medium" />
        </div>

        {/* Suite (Sin required) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-yellow-600/30 hover:bg-gray-50 transition-colors">
          <label className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-1 font-bold cursor-pointer">Cabina</label>
          <select value={busqueda.suite} onChange={(e) => setBusqueda({...busqueda, suite: e.target.value})} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Suite</option>
            {tiposSuite.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        </div>

        {/* Botón */}
        <div className="flex items-center bg-yellow-600 hover:bg-yellow-500 transition-colors md:w-48">
          <button type="submit" className="w-full h-full text-white text-[10px] tracking-[0.22em] uppercase px-6 py-5 font-bold flex justify-center items-center gap-2">
            Buscar <span className="text-lg">→</span>
          </button>
        </div>

      </form>
    </div>
  );
}