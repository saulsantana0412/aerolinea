"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';

export default function DetalleSuite() {
  const { id } = useParams();
  const router = useRouter();
  const [suite, setSuite] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuiteDetalle = async () => {
      const { data, error } = await supabase
        .from('tipos_suite')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) console.error("Error al cargar la suite:", error);
      else setSuite(data);
      setLoading(false);
    };

    if (id) fetchSuiteDetalle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#FAFAFA]">
        <p className="text-sm font-medium tracking-[0.2em] text-gray-400 uppercase animate-pulse">Cargando especificaciones de cabina...</p>
      </div>
    );
  }

  if (!suite) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-[#FAFAFA] p-4">
        <h2 className="font-serif text-2xl text-gray-800 mb-4">Habitáculo no encontrado</h2>
        <button onClick={() => router.push('/')} className="text-xs tracking-widest text-yellow-600 uppercase font-bold hover:underline">Volver al inicio</button>
      </div>
    );
  }

  // Diccionario extendido de amenidades y especificaciones premium según el tipo de suite
  const obtenerDetallesPremium = (nombre) => {
    const n = nombre.toLowerCase();
    if (n.includes('residence')) {
      return {
        dimensiones: "4.2 m² de espacio privado continuo",
        configuracion: "Cama doble independiente + Sala de estar",
        amenidades: ["Ducha privada en vuelo", "Servicio de mayordomo personal", "Catering exclusivo de Chef Michelin", "Cancelación flexible ilimitada"],
        tagline: "El pináculo del lujo aeronáutico transcontinental."
      };
    }
    if (n.includes('honeymoon')) {
      return {
        dimensiones: "3.1 m² optimizados para parejas",
        configuracion: "Dos asientos convertibles acoplados",
        amenidades: ["Divisor de privacidad retráctil", "Pantalla de entretenimiento doble 32\"", "Acceso prioritario a lounges VIP", "Maletas de mano ilimitadas"],
        tagline: "Un espacio íntimo compartido por encima de las nubes."
      };
    }
    return {
      dimensiones: "2.2 m² individuales de diseño ergonómico",
      configuracion: "Asiento-cama totalmente plano (180°)",
      amenidades: ["Aislamiento acústico pasivo", "Almacenamiento de equipaje integrado", "Conectividad satelital de alta velocidad", "Menú a la carta pre-ordenado"],
      tagline: "Privacidad absoluta optimizada para el rendimiento y el descanso corporativo."
    };
  };

  const detalles = obtenerDetallesPremium(suite.nombre);

  return (
    <main className="min-h-[90vh] bg-[#FAFAFA] text-blue-900 py-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto">
        
        {/* BOTÓN DE RETORNO */}
        <button 
          onClick={() => router.back()} 
          className="mb-10 text-[11px] tracking-[0.2em] uppercase text-gray-400 hover:text-yellow-600 transition-colors flex items-center gap-2 font-medium"
        >
          ← Volver a la colección
        </button>

        {/* SECCIÓN SUPERIOR: TÍTULO EDITORIAL */}
        <header className="border-b border-gray-200/80 pb-10 mb-12">
          <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-3 font-semibold">Configuración de Flota</div>
          <h1 className="font-serif text-[clamp(36px,5vw,56px)] font-light text-black leading-none mb-4 tracking-tight">
            {suite.nombre.split(' ')[0]} <em className="italic font-normal text-yellow-600">{suite.nombre.split(' ').slice(1).join(' ')}</em>
          </h1>
          <p className="text-[14px] text-gray-500 font-medium tracking-[0.02em]">{detalles.tagline}</p>
        </header>

        {/* DISEÑO EN DOS COLUMNAS ASIMÉTRICAS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* COLUMNA IZQUIERDA: CONTENEDOR DE IMAGEN / RENDER (5 Columnas) */}
          <div className="lg:col-span-5 w-full">
            <div className="relative aspect-[4/5] w-full rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300 border border-gray-100 shadow-inner overflow-hidden group">
              {/* Capa de diseño decorativa que simula una vista arquitectónica premium */}
              <div className="absolute inset-0 flex flex-col justify-between p-8 text-white z-10 bg-black/10">
                <div className="text-[10px] tracking-[0.3em] uppercase font-bold text-yellow-500/90">Exclusive Cabin View</div>
                <div className="text-xs font-light text-gray-200/80 tracking-wide">La disposición física exacta se selecciona durante el proceso de check-in espacial.</div>
              </div>
              
              {/* Reemplazar este div por una etiqueta <Image> de Next.js si se cuenta con recursos estáticos fijos */}
              <div className="absolute inset-0 bg-[url('/AVION.jpg')] bg-cover bg-center mix-blend-multiply opacity-45 group-hover:scale-105 transition-transform duration-700"></div>
            </div>
          </div>

          {/* COLUMNA DERECHA: INFORMACIÓN DETALLADA Y ESPECIFICACIONES (7 Columnas) */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* BLOQUE 1: MÉTRICAS CLAVE ENrounded CALLOUTS */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-white border border-gray-100 rounded-xl shadow-xs">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Capacidad Máxima</span>
                <span className="text-2xl font-light text-black">{suite.capacidad} {suite.capacidad > 1 ? 'Pasajeros' : 'Pasajero'}</span>
              </div>
              <div className="p-5 bg-white border border-gray-100 rounded-xl shadow-xs">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Dimensión Espacial</span>
                <span className="text-md font-medium text-gray-800 block mt-1">{detalles.dimensiones}</span>
              </div>
            </div>

            {/* BLOQUE 2: DISTRIBUCIÓN E INGENIERÍA DE INTERIORES */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-yellow-600">Arquitectura del Habitáculo</h3>
              <div className="p-6 bg-white border border-gray-100 rounded-xl space-y-3 text-sm text-gray-600">
                <p><strong className="text-black font-semibold">Disposición de asientos:</strong> {detalles.configuracion}.</p>
                <p>Equipada con controles neumáticos automatizados de última generación, iluminación ambiental adaptativa sincronizada con el huso horario de destino y paneles divisorios con atenuación acústica certificada.</p>
              </div>
            </div>

            {/* BLOQUE 3: AMENIDADES VIP INCLUIDAS */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-yellow-600">Servicios e Inclusiones Élite</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                {detalles.amenidades.map((amenidad, idx) => (
                  <li key={idx} className="flex items-center gap-3 bg-white p-4 border border-gray-100 rounded-xl shadow-2xs">
                    <span className="text-yellow-600 font-bold text-sm">✓</span>
                    {amenidad}
                  </li>
                ))}
              </ul>
            </div>

            {/* BLOQUE 4: ACCESO COMERCIAL Y RESERVAS */}
            <div className="p-8 bg-white border border-yellow-600/20 rounded-2xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <span className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Costo de Configuración</span>
                <div className="text-black font-serif">
                  {Number(suite.precio_extra) === 0 ? (
                    <span className="text-md font-bold text-blue-950 tracking-wider">INCLUIDO EN TARIFA BASE</span>
                  ) : (
                    <p className="text-xs text-gray-500 font-sans tracking-wide">
                      <span className="text-3xl font-light text-black tracking-tight">+${Number(suite.precio_extra).toLocaleString()}</span> USD / vuelo
                    </p>
                  )}
                </div>
              </div>
              
              <button 
                onClick={() => router.push('/rutas')}
                className="w-full sm:w-auto bg-blue-900 text-white font-sans text-[11px] tracking-[0.22em] uppercase px-8 py-4 rounded-xl hover:bg-blue-800 hover:shadow-lg transition-all duration-300 font-bold"
              >
                Buscar vuelos disponibles
              </button>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}