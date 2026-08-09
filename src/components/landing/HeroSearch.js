import Buscador from '@/components/Buscador';
import Button from '@/components/ui/Button';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

/**
 * Portada: bloque editorial + el buscador del sitio.
 * El buscador NO se duplica aquí: se reutiliza el mismo componente de
 * /rutas (antes eran dos formularios distintos que se desincronizaban).
 */
export default function HeroSearch() {
    return (
        /* Ocupa exactamente el 90% de la pantalla (100vh - 10vh del Navbar);
           flex-col reparte el espacio y empuja el buscador al fondo. */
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

            {/* Aquí no se fija al hacer scroll: va al final del hero */}
            <Buscador sticky={false} />
        </div>
    );
}
