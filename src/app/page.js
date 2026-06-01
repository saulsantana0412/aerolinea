import HeroSearch from '@/components/landing/HeroSearch';
import SuitesPreview from '@/components/landing/SuitesPreview';
import ServicesPreview from '@/components/landing/ServicesPreview';
import PhilosophyFooter from '@/components/landing/PhilosophyFooter';

export default function Home() {
  return (
    <div className="text-black font-san">
      {/* 1. Buscador y Hero */}
      <HeroSearch />

      {/* 2. Catálogo de Suites de la BD */}
      <SuitesPreview />

      {/* 3. Catálogo de Servicios VIP de la BD */}
      <ServicesPreview />

      {/* 4. Filosofía y Pie de página */}
      <PhilosophyFooter />
    </div>
  );
}