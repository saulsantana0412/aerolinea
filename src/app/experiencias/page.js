import Link from 'next/link';

export default function ExperienciaPage() {
  
  const PILARES_EXPERIENCIA = [
    {
      id: 'gastronomia',
      etiqueta: 'Arte Culinario',
      titulo: 'Alta Gastronomía a 40,000 pies',
      descripcion: 'Olvídese de los "horarios de servicio". Nuestro concepto Dine-on-Demand le permite ordenar desde caviar Beluga hasta cortes Wagyu en el momento exacto que lo desee. Cada plato es finalizado a bordo por nuestro chef ejecutivo y maridado con una selección de nuestra bodega galardonada.',
      caracteristicas: ['Menú degustación Michelin', 'Carta de vinos Grand Cru', 'Vajilla de porcelana fina china'],
      imagen: "bg-[url('/gastronomia.jpg')]" // <- Requiere imagen en public/
    },
    {
      id: 'descanso',
      etiqueta: 'Ingeniería Espacial',
      titulo: 'La Ciencia del Descanso Absoluto',
      descripcion: 'No solo vendemos asientos planos; controlamos el entorno. Nuestras cabinas mantienen una presión equivalente a una menor altitud y regulan la humedad para evitar la deshidratación y el jet-lag. Las suites están insonorizadas acústicamente para un silencio casi total.',
      caracteristicas: ['Lencería de algodón egipcio (600 hilos)', 'Iluminación circadiana', 'Aislamiento acústico de grado estudio'],
      imagen: "bg-[url('/descanso.jpg')]" // <- Requiere imagen en public/
    },
    {
      id: 'hospitalidad',
      etiqueta: 'Servicio Dedicado',
      titulo: 'Hospitalidad Invisible',
      descripcion: 'El verdadero lujo es no tener que pedir las cosas dos veces. Nuestros mayordomos, formados en los institutos de hospitalidad más prestigiosos de Suiza, anticipan sus necesidades manteniendo una presencia discreta para garantizar su absoluta privacidad.',
      caracteristicas: ['Un mayordomo por cada 4 suites', 'Asistencia de empaque y desempaque', 'Servicio de descubierta (Turndown)'],
      imagen: "bg-[url('/hospitalidad.jpg')]" // <- Requiere imagen en public/
    },
    {
      id: 'tierra',
      etiqueta: 'Logística Terrestre',
      titulo: 'Santuarios en Tierra',
      descripcion: 'La experiencia Aureum comienza mucho antes del despegue. Acceda a nuestras terminales privadas donde los controles de seguridad y aduanas se realizan en minutos. Relájese en nuestros lounges equipados con spa, bibliotecas y restaurantes a la carta.',
      caracteristicas: ['Terminales privadas exclusivas', 'Traslados en pista', 'Controles aduanales express'],
      imagen: "bg-[url('/terminal.jpg')]" // <- Requiere imagen en public/
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      
      {/* HERO INMERSIVO DE PANTALLA COMPLETA */}
      <section className="relative h-[80vh] w-full bg-gray-900 flex items-center justify-center overflow-hidden">
        {/* Imagen de fondo del Hero */}
        <div className="absolute inset-0 bg-[url('/experiencia-hero.jpg')] bg-cover bg-center opacity-60"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#FAFAFA]"></div>
        
        <div className="relative z-10 text-center px-6 max-w-4xl mt-20">
          <div className="text-[10px] tracking-[0.4em] uppercase text-yellow-500 mb-6 font-bold">
            El Estándar Aureum
          </div>
          <h1 className="font-serif text-[clamp(42px,6vw,72px)] font-light text-white leading-tight mb-8 drop-shadow-lg">
            Redefiniendo el arte <em className="italic text-yellow-500/90">de viajar.</em>
          </h1>
          <p className="text-gray-200 text-sm md:text-base font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
            Más allá de llevarle a su destino, transformamos el tiempo de tránsito en las horas más placenteras de su jornada. Un ecosistema diseñado para la élite global.
          </p>
        </div>
      </section>

      {/* SECCIONES DE LOS PILARES (DISEÑO ZIG-ZAG) */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-32 space-y-32">
        {PILARES_EXPERIENCIA.map((pilar, index) => {
          const isReversed = index % 2 !== 0;

          return (
            <div key={pilar.id} className={`flex flex-col lg:flex-row items-center gap-16 lg:gap-24 ${isReversed ? 'lg:flex-row-reverse' : ''}`}>
              
              {/* Contenedor Visual */}
              <div className="w-full lg:w-1/2">
                <div className="relative aspect-[4/5] rounded-t-full rounded-b-2xl overflow-hidden border border-gray-200 shadow-md group">
                  <div className={`absolute inset-0 ${pilar.imagen} bg-cover bg-center mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-[10s] ease-out`}></div>
                  {/* Capa de color sutil para unificar el tono de las fotos */}
                  <div className="absolute inset-0 bg-yellow-900/10 mix-blend-overlay pointer-events-none"></div>
                </div>
              </div>

              {/* Contenedor de Texto */}
              <div className="w-full lg:w-1/2 flex flex-col justify-center">
                <span className="flex items-center gap-4 text-[9px] tracking-[0.3em] uppercase text-yellow-600 font-bold mb-6">
                  <span className="w-8 h-px bg-yellow-600"></span>
                  {pilar.etiqueta}
                </span>
                
                <h2 className="font-serif text-[clamp(32px,4vw,48px)] font-light text-black leading-tight mb-6">
                  {pilar.titulo}
                </h2>
                
                <p className="text-gray-500 text-[15px] leading-relaxed mb-10 text-justify">
                  {pilar.descripcion}
                </p>

                <ul className="space-y-4">
                  {pilar.caracteristicas.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-4 text-sm text-gray-800 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-600"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          );
        })}
      </section>

      {/* CALL TO ACTION FINAL */}
      <section className="bg-blue-950 py-32 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-4xl md:text-5xl font-light text-white mb-8">
            Su lugar en las nubes está reservado.
          </h2>
          <p className="text-blue-200 text-sm font-light tracking-wide mb-12 max-w-xl mx-auto">
            Únase a nuestro exclusivo grupo de viajeros y experimente un nivel de sofisticación que hará que nunca quiera aterrizar.
          </p>
          <Link 
            href="/rutas" 
            className="inline-block border border-yellow-600 text-yellow-500 text-[11px] tracking-[0.25em] uppercase px-12 py-5 hover:bg-yellow-600 hover:text-white transition-all duration-300 font-bold"
          >
            Explorar Itinerarios
          </Link>
        </div>
      </section>

    </main>
  );
}