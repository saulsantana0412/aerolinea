import SectionHeader from '@/components/sections/SectionHeader';
import CTASection from '@/components/sections/CTASection';
import MediaImage from '@/components/ui/MediaImage';
import MetaInfo from '@/components/ui/MetaInfo';
import PriceDisplay from '@/components/ui/PriceDisplay';
import AmenitiesList from '@/components/ui/AmenitiesList';
import Button from '@/components/ui/Button';
import PlaneIcon from '@/components/icons/PlaneIcon';
import { obtenerSuitesConMeta } from '@/lib/suites';

export const metadata = {
  title: 'Colección de Suites',
  description: 'Santuarios privados por encima de las nubes: First Class Residence, Family Suite, Honeymoon Suite y más.',
};

// La lista viene de la BD (ids reales) fusionada con los textos editoriales;
// se consulta en cada request para no fijar ids de una siembra vieja.
export const dynamic = 'force-dynamic';

export default async function SuitesCatalogPage() {
  const suites = await obtenerSuitesConMeta();

  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <SectionHeader
        badge="Colección de Habitáculos"
        title="Santuarios privados"
        subtitle="por encima de las nubes"
        description="Nuestra flota está equipada con configuraciones espaciales que desafían los estándares de la aviación comercial. Elija el entorno que mejor se adapte al propósito de su viaje."
      />

      <div className="max-w-6xl mx-auto space-y-32">
        {suites.map((suite, index) => {
          const isReversed = index % 2 !== 0;
          const nombreParts = suite.nombre.split(' ');
          const nombrePrincipal = nombreParts[0];
          const nombreSecundario = nombreParts.slice(1).join(' ');

          return (
            <div key={suite.id} className={`flex flex-col lg:flex-row gap-12 lg:gap-20 items-center ${isReversed ? 'lg:flex-row-reverse' : ''}`}>
              <div className="w-full lg:w-1/2">
                <MediaImage
                  imagen={suite.imagenClass}
                  href={`/suites/${suite.id}`}
                  overlayLabel="Ver especificaciones"
                />
              </div>

              <div className="w-full lg:w-1/2 space-y-6">
                <MetaInfo items={[
                  { label: `Máx ${suite.capacidad} ${suite.capacidad > 1 ? 'Pasajeros' : 'Pasajero'}`, icon: <span className="w-2 h-2 rounded-full bg-brand-gold mr-2"></span> },
                  { label: suite.dimensiones }
                ]} />

                <h2 className="font-serif text-h1 font-light text-brand-dark leading-none">
                  {nombrePrincipal} <em className="italic text-brand-gold">{nombreSecundario}</em>
                </h2>

                <p className="text-brand-dark/60 text-body leading-relaxed">
                  {suite.descripcion}
                </p>

                <AmenitiesList amenidades={suite.amenidades} />

                <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <PriceDisplay
                    price={suite.precio_extra}
                    label="Costo de Upgrade"
                    variant="default"
                  />

                  <Button
                    href={`/suites/${suite.id}`}
                    variant="secondary"
                  >
                    Detalles técnicos
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <CTASection
        icon={<PlaneIcon className="w-6 h-6" color="currentColor" />}
        title="Su santuario está listo para el despegue."
        buttonText="Explorar Rutas Globales"
        buttonHref="/rutas"
      />
    </main>
  );
}