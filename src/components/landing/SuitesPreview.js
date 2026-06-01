"use client";

import Link from 'next/link';

// Datos estáticos extraídos de tu base de datos y ordenados por precio
const SUITES_DATA = [
  { id: '1', nombre: 'First Class Residence', capacidad: 2, precio_extra: 800 },
  { id: '2', nombre: 'Family Suite', capacidad: 4, precio_extra: 400 },
  { id: '3', nombre: 'Honeymoon Suite', capacidad: 2, precio_extra: 250 },
  { id: '4', nombre: 'Vertical Sleeper Pod', capacidad: 1, precio_extra: 150 },
  { id: '5', nombre: 'Single Pod', capacidad: 1, precio_extra: 0 },
];

export default function SuitesPreview() {
  
  const obtenerDescripcion = (capacidad, nombre) => {
    if (nombre.toLowerCase().includes('residence')) return "Una habitación privada completa con cama doble, sala de estar independiente, ducha en vuelo y servicio de mayordomo dedicado.";
    if (capacidad > 1) return "Íntima y cálida. Diseñada para compartir cada momento de la travesía con quien más quieres en un espacio sin interrupciones.";
    return "Precisión minimalista para el viajero que valora el silencio, el descanso profundo y el rendimiento máximo al aterrizar.";
  };

  const renderPrecio = (precio) => {
    const costo = Number(precio);
    if (costo === 0) {
      return <span className="text-[12px] font-medium tracking-widest text-gray-500 uppercase">Incluido en tarifa base</span>;
    }
    return (
      <>
        Desde <span className="text-[20px] font-light text-black tracking-tight">+${costo.toLocaleString()}</span> USD
      </>
    );
  };

  return (
    <section className="px-6 md:px-10 py-24 bg-[#FAFAFA]">
      {/* ... (El encabezado se mantiene exactamente igual que antes) ... */}
      <div className="mb-16 max-w-2xl">
        <div className="flex items-center gap-4 text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-6">
          <span className="block w-8 h-px bg-yellow-600"></span> Colección de Suites
        </div>
        <h2 className="font-serif text-[clamp(36px,5vw,52px)] font-light text-black leading-tight">
          Cada espacio,<br />un <em className="italic text-yellow-600">santuario en las nubes</em>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        {/* Aquí iteramos sobre SUITES_DATA en lugar del estado */}
        {SUITES_DATA.map((suite, index) => {
          const gridClass = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2';

          return (
            <Link 
              key={suite.id} 
              href={`/suites/${suite.id}`}
              className={`group relative p-10 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 ease-out hover:-translate-y-1 flex flex-col justify-end min-h-[380px] overflow-hidden ${gridClass}`}
            >
              {/* Contenido interior de la tarjeta se mantiene igual */}
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="absolute top-8 right-8 text-[10px] tracking-[0.2em] uppercase text-gray-400 group-hover:text-yellow-600 flex items-center gap-2 transition-colors z-10">
                Descubrir <i className="ti ti-arrow-right transform group-hover:translate-x-1 transition-transform"></i>
              </div>
              
              <div className="relative z-10 mt-auto">
                <div className="flex items-center gap-3 text-[10px] tracking-[0.3em] uppercase text-gray-400 mb-4">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-50 border border-gray-200 text-gray-600">{suite.capacidad}</span>
                  {suite.capacidad > 1 ? 'Pasajeros máx.' : 'Uso individual'}
                </div>
                
                <div className="font-serif text-[32px] font-light text-black leading-tight mb-4 group-hover:text-yellow-700 transition-colors">
                  {suite.nombre.split(' ')[0]}<br />
                  <em className="italic text-yellow-600/80">{suite.nombre.split(' ').slice(1).join(' ')}</em>
                </div>
                
                <div className="text-[13px] text-gray-500 leading-relaxed mb-8 max-w-sm">
                  {obtenerDescripcion(suite.capacidad, suite.nombre)}
                </div>
                
                <div className="font-sans text-[11px] text-yellow-600 tracking-[0.1em] border-t border-gray-100 pt-6">
                  {renderPrecio(suite.precio_extra)}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}