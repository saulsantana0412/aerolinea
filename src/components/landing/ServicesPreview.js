"use client";

import Link from 'next/link';

// Datos estáticos extraídos de tu base de datos
const SERVICIOS_DATA = [
  { 
    id: 'helicoptero', 
    nombre: 'Traslado en Helicóptero', 
    descripcion: 'Vuelo directo a la pista desde el helipuerto urbano.', 
    precio: 850, 
    tipo_cobro: 'Por Reserva',
    svg: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.45 10.45l2.1-2.1m0 0l2.1 2.1m-2.1-2.1v9m5.25-9l2.1-2.1m0 0l2.1 2.1m-2.1-2.1v9m5.25-9l2.1-2.1m0 0l2.1 2.1m-2.1-2.1v9M12 3v1.5m0 15V21m-6-1.5h12" /></svg>
  },
  { 
    id: 'chofer', 
    nombre: 'Traslado en Chófer', 
    descripcion: 'Recogida y traslado en vehículo de lujo (Clase S o similar).', 
    precio: 150, 
    tipo_cobro: 'Por Reserva',
    svg: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>
  },
  { 
    id: 'michelin', 
    nombre: 'Menú Michelin Exclusivo', 
    descripcion: 'Selección gastronómica de 5 tiempos preparada por chef privado.', 
    precio: 200, 
    tipo_cobro: 'Por Pasajero',
    svg: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-1.81.688l1.2 5.234c.142.617-.506 1.135-1.011.821l-4.704-2.923a.563.563 0 00-.54 0l-4.704 2.923c-.505.314-1.153-.204-1.011-.821l1.2-5.234a.563.563 0 00-.181-.688l-4.204-3.602c-.38-.325-.178-.948.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>
  },
  { 
    id: 'equipaje', 
    nombre: 'Equipaje Puerta a Puerta', 
    descripcion: 'Recogemos tus maletas en casa y te esperan en el hotel.', 
    precio: 120, 
    tipo_cobro: 'Por Reserva',
    svg: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>
  }
];

export default function ServiciosPreview() {
  return (
    <section className="px-6 md:px-10 py-24 bg-white">
      <div className="mb-16">
        <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-4">Experiencia VIP</div>
        <h2 className="font-serif text-[clamp(32px,5vw,46px)] font-light text-black leading-tight">
          Servicios de <em className="italic text-yellow-600">guante blanco</em>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICIOS_DATA.map((servicio) => (
          <Link 
            key={servicio.id} 
            href={`/servicios-vip#${servicio.id}`}
            className="group relative p-10 bg-[#FAFAFA] rounded-2xl border border-gray-100 hover:border-yellow-600/30 shadow-sm hover:shadow-xl transition-all duration-500 ease-out hover:-translate-y-1 flex flex-col h-full"
          >
            {/* Ícono envuelto en un círculo premium */}
            <div className="w-14 h-14 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-8 text-yellow-600 shadow-sm group-hover:scale-110 transition-transform duration-500">
              {servicio.svg}
            </div>
            
            <div className="font-serif text-[22px] font-light text-black mb-3 group-hover:text-yellow-700 transition-colors">
              {servicio.nombre}
            </div>
            
            <div className="text-[13px] text-gray-500 leading-relaxed mb-8 flex-grow">
              {servicio.descripcion}
            </div>
            
            <div className="text-[10px] tracking-[0.15em] uppercase font-bold text-black border-t border-gray-200 pt-5 flex justify-between items-center mt-auto">
              <span>+${servicio.precio} USD <span className="font-normal text-gray-400">({servicio.tipo_cobro})</span></span>
              <span className="text-yellow-600 transform translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}