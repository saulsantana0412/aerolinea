import Link from 'next/link';
import Button from '@/components/ui/Button';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

export default function PhilosophyFooter() {
  return (
    <>
      <section className="px-md lg:px-xl py-2xl border-t border-brand-gold grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 bg-white items-center">
        <div>
          <div className="text-ui uppercase text-brand-goldDark mb-6">Nuestra filosofía</div>
          <div className="font-serif text-h2 font-light text-brand-dark leading-tight">
            "El verdadero lujo no se mide en metros cuadrados, sino en la calidad del <em className="italic text-brand-gold">silencio</em>."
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

      <footer className="px-md lg:px-xl py-10 border-t border-brand-gold flex flex-col md:flex-row items-center justify-between bg-white gap-6">
        <div className="font-serif text-[18px] font-light tracking-[0.15em] text-brand-gold">
          Aureum <span className="italic font-light">Sky</span>
        </div>
        <div className="flex flex-wrap justify-center gap-6 md:gap-8">
          <Link href="/suites" className="text-ui uppercase text-brand-dark hover:text-brand-goldDark transition-all duration-300">Suites</Link>
          <Link href="/rutas" className="text-ui uppercase text-brand-dark hover:text-brand-goldDark transition-all duration-300">Rutas</Link>
          <Link href="/servicios-vip" className="text-ui uppercase text-brand-dark hover:text-brand-goldDark transition-all duration-300">Servicios VIP</Link>
          <Link href="/experiencias" className="text-ui uppercase text-brand-dark hover:text-brand-goldDark transition-all duration-300">Sobre nosotros</Link>
        </div>
        <div className="text-ui text-brand-dark/65 tracking-[0.05em] text-center md:text-right">
          © {new Date().getFullYear()} Aureum Sky. Todos los derechos reservados.
        </div>
      </footer>
    </>
  );
}