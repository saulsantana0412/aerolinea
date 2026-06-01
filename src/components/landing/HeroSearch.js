"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function HeroSearch() {
    const router = useRouter();
    const [destinos, setDestinos] = useState([]);
    const [tiposSuite, setTiposSuite] = useState([]);
    const [busqueda, setBusqueda] = useState({ origen: '', destino: '', fecha: '', suite: '' });

    useEffect(() => {
        const fetchData = async () => {
            // Traer destinos activos
            const { data: dataDestinos } = await supabase.from('v_destinos_activos').select('*');
            if (dataDestinos) setDestinos(dataDestinos);

            // Traer tipos de suite para el selector
            const { data: dataSuites } = await supabase.from('tipos_suite').select('id, nombre');
            if (dataSuites) setTiposSuite(dataSuites);
        };
        fetchData();
    }, []);

    const handleBuscar = (e) => {
        e.preventDefault();
        router.push('/rutas');
    };

    return (
        /* 1. CONTENEDOR PRINCIPAL: 
          Ocupa exactamente el 90% de la pantalla (100vh - 10vh del Navbar).
          Usamos flex y flex-col para distribuir el espacio interno.
        */
        <div className="flex flex-col min-h-[90vh]">
            <section className="relative flex-1 flex flex-col justify-center text-black overflow-hidden bg-gray-50">
                {/* Imagen de fondo fija */}
                <div className="absolute inset-0 bg-[url('/AVION2.jpg')] bg-cover bg-center bg-fixed opacity-20"></div>

                {/* Contenido encima */}
                <div className="relative z-10 max-w-xl px-10">
                    <div className="flex flex-1 items-center gap-4 text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-6">
                        <span className="block w-8 h-px bg-yellow-600"></span> Bienvenido a bordo
                    </div>

                    <h1 className="font-serif text-[clamp(48px,7vw,76px)] font-light leading-[1.05] text-black mb-4 tracking-tight">
                        Exclusividad<br />sin fronteras<br />
                        <em className="italic text-yellow-600">en cada altitud</em>
                    </h1>

                    <p className="text-[14px] text-gray-700 max-w-md leading-relaxed mb-12 tracking-[0.02em]">
                        Suites privadas en altitud. Chef Michelin, traslados en helicóptero y el silencio absoluto que mereces.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6">
                        <button className="bg-yellow-600 text-white text-[11px] tracking-[0.2em] uppercase px-8 py-4 font-sans hover:bg-yellow-500 transition-colors">
                            Reservar suite
                        </button>
                        <button className="text-[11px] tracking-[0.18em] uppercase text-black flex items-center gap-2 hover:text-yellow-600 transition-colors">
                            Ver vuelos disponibles <i className="ti ti-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </section>

            {/* 3. SEARCH BAR: 
        Ya no necesita una altura fija (min-h-[25vh]). Tomará la altura natural de su contenido 
        y el "flex-1" de arriba lo empujará perfectamente hacia abajo.
      */}
            <div className="bg-white border-y border-yellow-600 relative z-20">
                <form onSubmit={handleBuscar} className="flex flex-col md:flex-row w-full">
                    {/* Origen */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-yellow-600">
                        <div className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-2">Origen</div>
                        <select required value={busqueda.origen} onChange={(e) => setBusqueda({ ...busqueda, origen: e.target.value })} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none">
                            <option value="" disabled>Seleccione ciudad...</option>
                            {destinos.map(d => <option key={d.aeropuerto_id} value={d.codigo_iata}>{d.ciudad} · {d.codigo_iata}</option>)}
                        </select>
                    </div>
                    {/* Destino */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-yellow-600">
                        <div className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-2">Destino</div>
                        <select required value={busqueda.destino} onChange={(e) => setBusqueda({ ...busqueda, destino: e.target.value })} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none">
                            <option value="" disabled>Seleccione ciudad...</option>
                            {destinos.map(d => <option key={d.aeropuerto_id} value={d.codigo_iata}>{d.ciudad} · {d.codigo_iata}</option>)}
                        </select>
                    </div>
                    {/* Fecha */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-yellow-600">
                        <div className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-2">Fecha de salida</div>
                        <input type="date" value={busqueda.fecha} onChange={(e) => setBusqueda({ ...busqueda, fecha: e.target.value })} className="bg-transparent text-black text-[14px] w-full outline-none" />
                    </div>
                    {/* Suite */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-yellow-600">
                        <div className="text-[9px] tracking-[0.25em] uppercase text-yellow-600 mb-2">Tipo de suite</div>
                        <select value={busqueda.suite} onChange={(e) => setBusqueda({ ...busqueda, suite: e.target.value })} className="bg-transparent text-black text-[14px] w-full cursor-pointer outline-none">
                            <option value="">Cualquier suite</option>
                            {tiposSuite.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                        </select>
                    </div>
                    
                    {/* Botón */}
                    <div className="flex items-center px-8 py-6">
                        <button type="submit" className="w-full bg-yellow-600 text-white text-[10px] tracking-[0.22em] uppercase px-6 py-4 hover:bg-yellow-500 transition-colors">
                            Buscar vuelos
                        </button>
                    </div>
                </form>
            </div>

        </div>
    );
}