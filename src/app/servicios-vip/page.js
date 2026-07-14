import SectionHeader from '@/components/sections/SectionHeader';
import CTASection from '@/components/sections/CTASection';
import PriceDisplay from '@/components/ui/PriceDisplay';
import Button from '@/components/ui/Button';
import MediaImage from '@/components/ui/MediaImage';

const SERVICIOS_DATA = [
  { id: 'helicoptero', nombre: 'Traslado en Helicóptero', descripcion: 'Vuelo directo a la pista desde el helipuerto urbano para evitar el tráfico de la ciudad y comenzar el viaje con espectaculares vistas aéreas.', precio: 850, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/heli.png')]" },
  { id: 'chofer', nombre: 'Traslado en Chófer (Black Car)', descripcion: 'Recogida y traslado en la puerta de su domicilio con una flota exclusiva de vehículos Mercedes-Benz Clase S, agua premium y conexión Wi-Fi.', precio: 150, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/blackcar.png')]" },
  { id: 'michelin', nombre: 'Menú Michelin Exclusivo', descripcion: 'Selección gastronómica de 5 tiempos elaborada a más de 30,000 pies de altura. Ingredientes de temporada maridados con una selecta carta de vinos.', precio: 200, tipo_cobro: 'Por Pasajero', imagen: "bg-[url('/food.png')]" },
  { id: 'equipaje', nombre: 'Equipaje Puerta a Puerta', descripcion: 'Servicio integral de logística. Nuestro equipo retira el equipaje pesado en su residencia 24 horas antes del vuelo y lo entrega directamente en su suite de hotel.', precio: 120, tipo_cobro: 'Por Reserva', imagen: "bg-[url('/luggage.png')]" }
];

export const metadata = {
  title: 'Servicios VIP',
  description: 'Servicios de guante blanco: traslados en helicóptero, chófer privado, menú Michelin y equipaje puerta a puerta.',
};

export default function ServiciosVipPage() {
  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <SectionHeader 
        title="El viaje comienza"
        subtitle="antes de despegar"
        description="Diseñamos servicios adicionales para eliminar cualquier fricción en su itinerario. Personalice su experiencia y permítanos encargarnos de los detalles terrenales."
      />

      <div className="max-w-5xl mx-auto space-y-24">
        {SERVICIOS_DATA.map((servicio, index) => {
          const isReversed = index % 2 !== 0;

          return (
            <div 
              key={servicio.id} 
              id={servicio.id} 
              className={`flex flex-col md:flex-row gap-12 items-center scroll-mt-32 ${isReversed ? 'md:flex-row-reverse' : ''}`}
            >
              <div className="w-full md:w-1/2">
                <MediaImage imagen={servicio.imagen} />
              </div>

              <div className="w-full md:w-1/2 space-y-6">
                <div className="text-ui uppercase text-brand-goldDark font-bold border-b border-brand-border pb-2 inline-block">
                  Servicio a la carta
                </div>

                <h2 className="font-serif text-h1 font-light text-brand-dark leading-tight">
                  {servicio.nombre}
                </h2>

                <p className="text-brand-dark/60 text-body leading-relaxed">
                  {servicio.descripcion}
                </p>

                <div className="mt-4">
                  <PriceDisplay
                    price={servicio.precio}
                    label="Costo Adicional"
                    variant="large"
                  />
                  <span className="block text-ui font-medium text-brand-goldDark mt-1 uppercase tracking-widest">{servicio.tipo_cobro}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <CTASection 
        title="Añada estos servicios durante su reserva."
        buttonText="Buscar vuelos disponibles"
        buttonHref="/rutas"
        icon={null}
      />
    </main>
  );
}