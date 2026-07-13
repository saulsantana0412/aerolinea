import HeroSection from '@/components/sections/HeroSection';
import AlternatingSection from '@/components/sections/AlternatingSection';
import CTASection from '@/components/sections/CTASection';
import MediaImage from '@/components/ui/MediaImage';

export default function ExperienciaPage() {
  
  const PILARES_EXPERIENCIA = [
    {
      id: 'gastronomia',
      etiqueta: 'Arte Culinario',
      titulo: 'Alta Gastronomía a 40,000 pies',
      descripcion: 'Olvídese de los "horarios de servicio". Nuestro concepto Dine-on-Demand le permite ordenar desde caviar Beluga hasta cortes Wagyu en el momento exacto que lo desee. Cada plato es finalizado a bordo por nuestro chef ejecutivo y maridado con una selección de nuestra bodega galardonada.',
      caracteristicas: ['Menú degustación Michelin', 'Carta de vinos Grand Cru', 'Vajilla de porcelana fina china'],
      imagen: "bg-[url('/gastronomia.png')]"
    },
    {
      id: 'descanso',
      etiqueta: 'Ingeniería Espacial',
      titulo: 'La Ciencia del Descanso Absoluto',
      descripcion: 'No solo vendemos asientos planos; controlamos el entorno. Nuestras cabinas mantienen una presión equivalente a una menor altitud y regulan la humedad para evitar la deshidratación y el jet-lag. Las suites están insonorizadas acústicamente para un silencio casi total.',
      caracteristicas: ['Lencería de algodón egipcio (600 hilos)', 'Iluminación circadiana', 'Aislamiento acústico de grado estudio'],
      imagen: "bg-[url('/descanso.png')]"
    },
    {
      id: 'hospitalidad',
      etiqueta: 'Servicio Dedicado',
      titulo: 'Hospitalidad Invisible',
      descripcion: 'El verdadero lujo es no tener que pedir las cosas dos veces. Nuestros mayordomos, formados en los institutos de hospitalidad más prestigiosos de Suiza, anticipan sus necesidades manteniendo una presencia discreta para garantizar su absoluta privacidad.',
      caracteristicas: ['Un mayordomo por cada 4 suites', 'Asistencia de empaque y desempaque', 'Servicio de descubierta (Turndown)'],
      imagen: "bg-[url('/hospitalidad.png')]"
    },
    {
      id: 'tierra',
      etiqueta: 'Logística Terrestre',
      titulo: 'Santuarios en Tierra',
      descripcion: 'La experiencia Aureum comienza mucho antes del despegue. Acceda a nuestras terminales privadas donde los controles de seguridad y aduanas se realizan en minutos. Relájese en nuestros lounges equipados con spa, bibliotecas y restaurantes a la carta.',
      caracteristicas: ['Terminales privadas exclusivas', 'Traslados en pista', 'Controles aduanales express'],
      imagen: "bg-[url('/terminal.png')]"
    }
  ];

  return (
    <main className="min-h-screen bg-brand-bg pb-16">

      <HeroSection 
        backgroundImage="bg-[url('/experiencia-hero.png')]"
        badge="El Estándar Aureum"
        title="Redefiniendo el arte"
        subtitle="de viajar."
        description="Más allá de llevarle a su destino, transformamos el tiempo de tránsito en las horas más placenteras de su jornada. Un ecosistema diseñado para la élite global."
      />

      <AlternatingSection 
        items={PILARES_EXPERIENCIA}
        renderImage={(pilar) => (
          <MediaImage
            imagen={pilar.imagen}
            rounded="rounded-t-full rounded-b-2xl"
            aspect="aspect-[4/5]"
            shadow="shadow-elevated"
          />
        )}
        renderContent={(pilar) => (
          <>
            <span className="flex items-center gap-4 text-ui uppercase text-brand-goldDark font-bold mb-6">
              <span className="w-8 h-px bg-brand-gold"></span>
              {pilar.etiqueta}
            </span>

            <h2 className="font-serif text-h1 font-light text-brand-dark leading-tight mb-6">
              {pilar.titulo}
            </h2>

            <p className="text-brand-dark/60 text-body leading-relaxed mb-10 text-justify">
              {pilar.descripcion}
            </p>

            <ul className="space-y-4">
              {pilar.caracteristicas.map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 text-sm text-brand-dark font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-gold"></div>
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}
      />

      <CTASection 
        title="Su lugar en las nubes está reservado."
        description="Únase a nuestro exclusivo grupo de viajeros y experimente un nivel de sofisticación que hará que nunca quiera aterrizar."
        buttonText="Explorar Itinerarios"
        buttonHref="/rutas"
      />

    </main>
  );
}