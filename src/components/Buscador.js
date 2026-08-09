"use client";

import { Suspense, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useSearchParams } from 'next/navigation';
import Button from './ui/Button';
import ArrowRightIcon from './icons/ArrowRightIcon';
import CloseIcon from './icons/CloseIcon';

const FILTROS_VACIOS = { origen: '', destino: '', fecha: '', regreso: '', suite: '' };

const filtrosDesdeParams = (searchParams) => ({
  origen: searchParams.get('origen') || '',
  destino: searchParams.get('destino') || '',
  fecha: searchParams.get('fecha') || '',
  regreso: searchParams.get('regreso') || '',
  suite: searchParams.get('suite') || '',
});

function BuscadorContenido({ sticky }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [destinos, setDestinos] = useState([]);
  const [tiposSuite, setTiposSuite] = useState([]);
  // Arranca con los filtros que ya vienen en la URL (p. ej. desde la portada)
  const [busqueda, setBusqueda] = useState(() => filtrosDesdeParams(searchParams));

  useEffect(() => {
    const fetchData = async () => {
      const { data: dataDestinos } = await supabase.from('aeropuertos').select('id, codigo_iata, nombre');
      if (dataDestinos) setDestinos(dataDestinos);

      const { data: dataSuites } = await supabase.from('tipos_suite').select('id, nombre');
      if (dataSuites) setTiposSuite(dataSuites);
    };
    fetchData();
  }, []);

  // Si los parámetros cambian después (p. ej. al usar "Limpiar" o navegar),
  // se re-sincroniza el estado. Patrón de "estado derivado con reinicio":
  // el reset ocurre durante el render, sin efectos que provoquen renders extra.
  const paramsActuales = searchParams.toString();
  const [paramsSincronizados, setParamsSincronizados] = useState(paramsActuales);
  if (paramsActuales !== paramsSincronizados) {
    setParamsSincronizados(paramsActuales);
    setBusqueda(filtrosDesdeParams(searchParams));
  }

  const hayFiltrosActivos = Object.values(busqueda).some(Boolean);

  const handleBuscar = (e) => {
    e.preventDefault();

    // Creamos los parámetros de URL solo con los campos que el usuario llenó
    const params = new URLSearchParams();
    if (busqueda.origen) params.append('origen', busqueda.origen);
    if (busqueda.destino) params.append('destino', busqueda.destino);
    if (busqueda.fecha) params.append('fecha', busqueda.fecha);
    if (busqueda.regreso) params.append('regreso', busqueda.regreso);
    if (busqueda.suite) params.append('suite', busqueda.suite);

    const queryString = params.toString();

    // Redirigimos a la página de rutas con o sin parámetros
    router.push(queryString ? `/rutas?${queryString}` : '/rutas');
  };

  const handleLimpiar = () => {
    setBusqueda(FILTROS_VACIOS);
    router.push('/rutas');
  };

  return (
    <div
      className={`w-full border-y border-brand-gold bg-white ${
        sticky ? 'sticky top-[10vh] z-30 shadow-soft' : 'relative z-20'
      }`}
    >
      <form onSubmit={handleBuscar} className="flex flex-col md:flex-row w-full max-w-7xl mx-auto">

        {/* Origen (Sin required, opción por defecto vacía) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-brand-gold/30 hover:bg-brand-bg transition-all duration-300">
          <label className="text-ui uppercase text-brand-goldDark mb-1 font-bold cursor-pointer">Origen</label>
          <select value={busqueda.origen} onChange={(e) => setBusqueda({...busqueda, origen: e.target.value})} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Origen</option>
            {destinos.map(d => (
              // Cambiamos d.id por d.codigo_iata
              <option key={d.id} value={d.codigo_iata}>{d.codigo_iata} - {d.nombre}</option>
            ))}
          </select>
        </div>

        {/* Destino (Sin required, opción por defecto vacía) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-brand-gold/30 hover:bg-brand-bg transition-all duration-300">
          <label className="text-ui uppercase text-brand-goldDark mb-1 font-bold cursor-pointer">Destino</label>
          <select value={busqueda.destino} onChange={(e) => setBusqueda({...busqueda, destino: e.target.value})} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Destino</option>
            {destinos.map(d => (
              // Cambiamos d.id por d.codigo_iata
              <option key={d.id} value={d.codigo_iata}>{d.codigo_iata} - {d.nombre}</option>
            ))}
          </select>
        </div>

        {/* Fecha (Sin required) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-brand-gold/30 hover:bg-brand-bg transition-all duration-300">
          <label className="text-ui uppercase text-brand-goldDark mb-1 font-bold cursor-pointer">Salida</label>
          <input
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={busqueda.fecha}
            onChange={(e) => setBusqueda({ ...busqueda, fecha: e.target.value })}
            className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none font-medium"
          />
        </div>

        {/* Regreso (opcional: activa la búsqueda de ida y vuelta) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-brand-gold/30 hover:bg-brand-bg transition-all duration-300">
          <label className="text-ui uppercase text-brand-goldDark mb-1 font-bold cursor-pointer">Regreso</label>
          <input
            type="date"
            min={busqueda.fecha || new Date().toISOString().split('T')[0]}
            value={busqueda.regreso}
            onChange={(e) => setBusqueda({ ...busqueda, regreso: e.target.value })}
            className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none font-medium"
          />
        </div>

        {/* Suite (Sin required) */}
        <div className="flex flex-col flex-1 px-6 py-5 border-b md:border-b-0 md:border-r border-brand-gold/30 hover:bg-brand-bg transition-all duration-300">
          <label className="text-ui uppercase text-brand-goldDark mb-1 font-bold cursor-pointer">Cabina</label>
          <select value={busqueda.suite} onChange={(e) => setBusqueda({...busqueda, suite: e.target.value})} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none appearance-none font-medium">
            <option value="">Cualquier Suite</option>
            {tiposSuite.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
          </select>
        </div>

        {/* Limpiar filtros */}
        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={handleLimpiar}
            className="flex items-center justify-center gap-1.5 px-4 py-2 md:py-0 text-ui uppercase font-bold text-brand-dark/65 hover:text-brand-error transition-all duration-300"
          >
            <CloseIcon className="w-3.5 h-3.5" /> Limpiar
          </button>
        )}

        {/* Botón */}
        <div className="flex items-center md:w-48">
          <Button type="submit" fullWidth className="h-full py-5">
            Buscar <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>

      </form>
    </div>
  );
}

/**
 * Buscador de vuelos único del sitio: se usa igual en la portada y en
 * /rutas. Siempre navega a /rutas con los filtros en la URL, así que en
 * /rutas también refleja los filtros activos y permite limpiarlos.
 *
 * @param sticky  Si queda fijo bajo la barra de navegación al hacer scroll
 *                (true en /rutas). En la portada va al final del hero, así
 *                que se usa false.
 *
 * El límite de Suspense va aquí dentro porque useSearchParams lo exige al
 * prerenderizar; de este modo cualquier página puede montarlo sin envolverlo.
 */
export default function Buscador({ sticky = true }) {
  return (
    <Suspense
      fallback={
        <div className="h-[92px] w-full border-y border-brand-gold bg-white" />
      }
    >
      <BuscadorContenido sticky={sticky} />
    </Suspense>
  );
}
