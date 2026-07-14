import Button from '@/components/ui/Button';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

// El pie de página con enlaces y copyright ahora es global (SiteFooter, en el
// layout); este componente conserva solo la sección editorial de filosofía.
export default function PhilosophyFooter() {
  return (
    <section className="px-md lg:px-xl py-2xl border-t border-brand-gold grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 bg-white items-center">
      <div>
        <div className="text-ui uppercase text-brand-goldDark mb-6">Nuestra filosofía</div>
        <div className="font-serif text-h2 font-light text-brand-dark leading-tight">
          &ldquo;El verdadero lujo no se mide en metros cuadrados, sino en la calidad del <em className="italic text-brand-gold">silencio</em>.&rdquo;
        </div>
      </div>
      <div>
        <div className="text-small text-brand-dark/70 leading-relaxed">
          <p className="mb-4">Fundamos Aureum Sky con una certeza: el mundo ya tiene suficientes aerolíneas de primera clase. Lo que faltaba era algo radicalmente distinto — un espacio aéreo donde la privacidad, el arte y la gastronomía confluyen en una experiencia sin parangón.</p>
          <p className="mb-4">Cada Suite es diseñada por arquitectos de interiores de lujo. Cada ruta, curada para minimizar el tiempo en tierra y maximizar el tiempo en el aire. Cada miembro de la tripulación, formado durante 18 meses antes de su primer vuelo.</p>
          <Button variant="ghost" href="/experiencias">
            Conocer nuestra historia <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>
        <div className="mt-6 font-serif italic text-small text-brand-gold">— Aureum Sky, fundada 2019</div>
      </div>
    </section>
  );
}
