import Link from 'next/link';

export default function PhilosophyFooter() {
  return (
    <>
      <section className="px-10 py-24 border-t border-yellow-600 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 bg-white items-center">
        <div>
          <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-6">Nuestra filosofía</div>
          <div className="font-serif text-[36px] font-light text-black leading-tight">
            "El verdadero lujo no se mide en metros cuadrados, sino en la calidad del <em className="italic text-yellow-600">silencio</em>."
          </div>
        </div>
        <div>
          <div className="text-[13px] text-gray-700 leading-relaxed">
            <p className="mb-4">Fundamos Lumière Airways con una certeza: el mundo ya tiene suficientes aerolíneas de primera clase. Lo que faltaba era algo radicalmente distinto — un espacio aéreo donde la privacidad, el arte y la gastronomía confluyen en una experiencia sin parangón.</p>
            <p className="mb-4">Cada Suite es diseñada por arquitectos de interiores de lujo. Cada ruta, curada para minimizar el tiempo en tierra y maximizar el tiempo en el aire. Cada miembro de la tripulación, formado durante 18 meses antes de su primer vuelo.</p>
            <button className="text-[11px] tracking-[0.18em] uppercase text-black flex items-center gap-2 hover:text-yellow-600 transition-colors">
              Conocer nuestra historia <i className="ti ti-arrow-right"></i>
            </button>
          </div>
          <div className="mt-6 font-serif italic text-[15px] text-yellow-600">— Lumière Airways, fundada 2019</div>
        </div>
      </section>

      <footer className="px-10 py-10 border-t border-yellow-600 flex flex-col md:flex-row items-center justify-between bg-white gap-6">
        <div className="font-serif text-[18px] font-light tracking-[0.15em] text-yellow-600">
          Lumière <span className="italic font-light">Airways</span>
        </div>
        <div className="flex flex-wrap justify-center gap-6 md:gap-8">
          <Link href="/rutas" className="text-[10px] tracking-[0.18em] uppercase text-black hover:text-yellow-600 transition-colors">Suites</Link>
          <Link href="/rutas" className="text-[10px] tracking-[0.18em] uppercase text-black hover:text-yellow-600 transition-colors">Rutas</Link>
          <Link href="#" className="text-[10px] tracking-[0.18em] uppercase text-black hover:text-yellow-600 transition-colors">Servicios VIP</Link>
          <Link href="#" className="text-[10px] tracking-[0.18em] uppercase text-black hover:text-yellow-600 transition-colors">Sobre nosotros</Link>
        </div>
        <div className="text-[10px] text-gray-500 tracking-[0.05em] text-center md:text-right">
          © {new Date().getFullYear()} Lumière Airways. Todos los derechos reservados.
        </div>
      </footer>
    </>
  );
}