import Link from 'next/link';

export default function ServiciosVipPage() {
  
  // Reutilizamos el mismo arreglo para construir la página completa
  const SERVICIOS_DATA = [
    { id: 'helicoptero', nombre: 'Traslado en Helicóptero', descripcion: 'Vuelo directo a la pista desde el helipuerto urbano para evitar el tráfico de la ciudad y comenzar el viaje con espectaculares vistas aéreas.', precio: 850, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/heli.jpg')]" },
    { id: 'chofer', nombre: 'Traslado en Chófer (Black Car)', descripcion: 'Recogida y traslado en la puerta de su domicilio con una flota exclusiva de vehículos Mercedes-Benz Clase S, agua premium y conexión Wi-Fi.', precio: 150, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/blackcar.jpg')]" },
    { id: 'michelin', nombre: 'Menú Michelin Exclusivo', descripcion: 'Selección gastronómica de 5 tiempos elaborada a más de 30,000 pies de altura. Ingredientes de temporada maridados con una selecta carta de vinos.', precio: 200, tipo_cobro: 'Por Pasajero', imagen: "bg-[url('/food.jpg')]" },
    { id: 'equipaje', nombre: 'Equipaje Puerta a Puerta', descripcion: 'Servicio integral de logística. Nuestro equipo retira el equipaje pesado en su residencia 24 horas antes del vuelo y lo entrega directamente en su suite de hotel.', precio: 120, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/luggage.jpg')]" }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-4xl mx-auto mb-20 text-center">
        <h1 className="font-serif text-[clamp(40px,6vw,64px)] font-light text-black leading-tight mb-6">
          El viaje comienza <em className="italic text-yellow-600">antes de despegar</em>
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
          Diseñamos servicios adicionales para eliminar cualquier fricción en su itinerario. Personalice su experiencia y permítanos encargarnos de los detalles terrenales.
        </p>
      </div>

      <div className="max-w-5xl mx-auto space-y-24">
        {SERVICIOS_DATA.map((servicio, index) => {
          // Alternar la dirección de la imagen/texto para un diseño editorial dinámico
          const isReversed = index % 2 !== 0;

          return (
            <div 
              key={servicio.id} 
              id={servicio.id} 
              className={`flex flex-col md:flex-row gap-12 items-center scroll-mt-32 ${isReversed ? 'md:flex-row-reverse' : ''}`}
            >
              {/* Imagen Ilustrativa */}
              <div className={`w-full md:w-1/2 aspect-[4/3] rounded-2xl bg-gray-200 border border-gray-100 shadow-inner overflow-hidden ${servicio.imagen} bg-cover bg-center mix-blend-multiply opacity-80`}></div>
              
              {/* Detalles del Servicio */}
              <div className="w-full md:w-1/2 space-y-6">
                <div className="text-[10px] tracking-[0.25em] uppercase text-yellow-600 font-bold border-b border-gray-200 pb-2 inline-block">
                  Servicio a la carta
                </div>
                
                <h2 className="font-serif text-[36px] font-light text-black leading-tight">
                  {servicio.nombre}
                </h2>
                
                <p className="text-gray-600 text-[15px] leading-relaxed">
                  {servicio.descripcion}
                </p>
                
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm inline-block w-full sm:w-auto mt-4">
                  <span className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Costo Adicional</span>
                  <span className="text-3xl font-light text-black">+${servicio.precio} <span className="text-sm text-gray-500 font-sans tracking-normal">USD</span></span>
                  <span className="block text-xs font-medium text-yellow-600 mt-1 uppercase tracking-widest">{servicio.tipo_cobro}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Botón Call to Action final */}
      <div className="mt-32 text-center border-t border-gray-200 pt-16">
        <h3 className="font-serif text-3xl font-light text-black mb-6">Añada estos servicios durante su reserva.</h3>
        <Link href="/rutas" className="inline-block bg-blue-900 text-white font-sans text-[11px] tracking-[0.22em] uppercase px-10 py-5 rounded-xl hover:bg-blue-800 transition-colors shadow-lg font-bold">
          Buscar vuelos disponibles
        </Link>
      </div>
    </main>
  );
}