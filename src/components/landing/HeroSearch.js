"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

export default function HeroSearch() {
    const router = useRouter();
    const [destinos, setDestinos] = useState([]);
    const [tiposSuite, setTiposSuite] = useState([]);
    const [busqueda, setBusqueda] = useState({ origen: '', destino: '', fecha: '', regreso: '', suite: '' });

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

        const params = new URLSearchParams();
        if (busqueda.origen) params.append('origen', busqueda.origen);
        if (busqueda.destino) params.append('destino', busqueda.destino);
        if (busqueda.fecha) params.append('fecha', busqueda.fecha);
        if (busqueda.regreso) params.append('regreso', busqueda.regreso);
        if (busqueda.suite) params.append('suite', busqueda.suite);

        const queryString = params.toString();
        router.push(queryString ? `/rutas?${queryString}` : '/rutas');
    };

    return (
        /* 1. CONTENEDOR PRINCIPAL: 
          Ocupa exactamente el 90% de la pantalla (100vh - 10vh del Navbar).
          Usamos flex y flex-col para distribuir el espacio interno.
        */
        <div className="flex flex-col min-h-[90vh]">
            <section className="relative flex-1 flex flex-col justify-center text-brand-dark overflow-hidden bg-brand-bg">
                {/* Imagen de fondo fija */}
                <div className="absolute inset-0 bg-[url('/AVION2.jpg')] bg-cover bg-center bg-fixed opacity-20"></div>

                {/* Contenido encima */}
                <div className="relative z-10 max-w-xl px-md lg:px-xl">
                    <div className="flex flex-1 items-center gap-4 text-ui uppercase text-brand-goldDark mb-6">
                        <span className="block w-8 h-px bg-brand-gold"></span> Bienvenido a bordo
                    </div>

                    <h1 className="font-serif text-display font-light leading-[1.05] text-brand-dark mb-4 tracking-tight">
                        Exclusividad<br />sin fronteras<br />
                        <em className="italic text-brand-gold">en cada altitud</em>
                    </h1>

                    <p className="text-small text-brand-dark/70 max-w-md leading-relaxed mb-12 tracking-[0.02em]">
                        Suites privadas en altitud. Chef Michelin, traslados en helicóptero y el silencio absoluto que mereces.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6">
                        <Button href="/suites">Reservar suite</Button>
                        <Button href="/rutas" variant="ghost">
                            Ver vuelos disponibles <ArrowRightIcon className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* 3. SEARCH BAR: 
        Ya no necesita una altura fija (min-h-[25vh]). Tomará la altura natural de su contenido 
        y el "flex-1" de arriba lo empujará perfectamente hacia abajo.
      */}
            <div className="bg-white border-y border-brand-gold relative z-20">
                <form onSubmit={handleBuscar} className="flex flex-col md:flex-row w-full">
                    {/* Origen: opcional, igual que el buscador de /rutas */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-brand-gold">
                        <div className="text-ui uppercase text-brand-goldDark mb-2 font-bold">Origen</div>
                        <select value={busqueda.origen} onChange={(e) => setBusqueda({ ...busqueda, origen: e.target.value })} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none">
                            <option value="">Cualquier ciudad</option>
                            {destinos.map(d => <option key={d.aeropuerto_id} value={d.codigo_iata}>{d.ciudad} · {d.codigo_iata}</option>)}
                        </select>
                    </div>
                    {/* Destino: opcional */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-brand-gold">
                        <div className="text-ui uppercase text-brand-goldDark mb-2 font-bold">Destino</div>
                        <select value={busqueda.destino} onChange={(e) => setBusqueda({ ...busqueda, destino: e.target.value })} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none">
                            <option value="">Cualquier ciudad</option>
                            {destinos.map(d => <option key={d.aeropuerto_id} value={d.codigo_iata}>{d.ciudad} · {d.codigo_iata}</option>)}
                        </select>
                    </div>
                    {/* Fecha: no se permiten fechas pasadas */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-brand-gold">
                        <div className="text-ui uppercase text-brand-goldDark mb-2 font-bold">Fecha de salida</div>
                        <input type="date" min={new Date().toISOString().split('T')[0]} value={busqueda.fecha} onChange={(e) => setBusqueda({ ...busqueda, fecha: e.target.value })} className="bg-transparent text-brand-dark text-small w-full outline-none" />
                    </div>
                    {/* Regreso: opcional; convierte la búsqueda en ida y vuelta */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-brand-gold">
                        <div className="text-ui uppercase text-brand-goldDark mb-2 font-bold">Regreso (opcional)</div>
                        <input type="date" min={busqueda.fecha || new Date().toISOString().split('T')[0]} value={busqueda.regreso} onChange={(e) => setBusqueda({ ...busqueda, regreso: e.target.value })} className="bg-transparent text-brand-dark text-small w-full outline-none" />
                    </div>
                    {/* Suite */}
                    <div className="flex flex-col flex-1 px-8 py-6 border-b md:border-b-0 md:border-r border-brand-gold">
                        <div className="text-ui uppercase text-brand-goldDark mb-2 font-bold">Tipo de suite</div>
                        <select value={busqueda.suite} onChange={(e) => setBusqueda({ ...busqueda, suite: e.target.value })} className="bg-transparent text-brand-dark text-small w-full cursor-pointer outline-none">
                            <option value="">Cualquier suite</option>
                            {tiposSuite.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                        </select>
                    </div>

                    {/* Botón */}
                    <div className="flex items-center px-8 py-6">
                        <Button type="submit" fullWidth>
                            Buscar vuelos
                        </Button>
                    </div>
                </form>
            </div>

        </div>
    );
}