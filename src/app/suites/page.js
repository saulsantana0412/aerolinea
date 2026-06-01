import Link from 'next/link';

export default function SuitesCatalogPage() {
  
  // Catálogo maestro estático. Mantenemos los IDs reales para enlazar con la ruta de detalles
  const SUITES_CATALOG = [
    { 
      id: '1', 
      nombre: 'First Class Residence', 
      capacidad: 2, 
      precio_extra: 800,
      dimensiones: '4.2 m² de espacio privado',
      descripcion: 'El pináculo del lujo aeronáutico transcontinental. Una habitación privada completa con cama doble, sala de estar independiente, y un nivel de privacidad sin precedentes en la aviación comercial.',
      amenidades: ['Ducha privada en vuelo', 'Mayordomo personal', 'Catering Chef Michelin'],
      imagen: "bg-[url('/residence.jpg')]" 
    },
    { 
      id: '2', 
      nombre: 'Family Suite', 
      capacidad: 4, 
      precio_extra: 400,
      dimensiones: '5.5 m² optimizados para grupos',
      descripcion: 'Diseñada para mantener unida a la familia. Cuatro asientos configurables que se transforman en un área de comedor compartida o en un espacio de descanso interconectado.',
      amenidades: ['Mesa de comedor central', 'Pantallas cuádruples sincronizadas', 'Acceso prioritario familiar'],
      imagen: "bg-[url('/family.jpg')]" 
    },
    { 
      id: '3', 
      nombre: 'Honeymoon Suite', 
      capacidad: 2, 
      precio_extra: 250,
      dimensiones: '3.1 m² para parejas',
      descripcion: 'Íntima y cálida. Dos asientos centrales que se fusionan en una cama doble ininterrumpida, permitiendo compartir cada momento de la travesía con quien más quieres.',
      amenidades: ['Divisor de privacidad retráctil', 'Doble pantalla 32"', 'Vinos y champán ilimitados'],
      imagen: "bg-[url('/honeymoon.jpg')]" 
    },
    { 
      id: '4', 
      nombre: 'Vertical Sleeper Pod', 
      capacidad: 1, 
      precio_extra: 150,
      dimensiones: '1.8 m² de diseño vertical',
      descripcion: 'Ingeniería espacial avanzada. Un soporte ergonómico que permite descansar en una posición semi-vertical con gravedad cero, reduciendo la fatiga en vuelos ultralargos.',
      amenidades: ['Soporte anti-gravedad', 'Masaje lumbar integrado', 'Abordaje express'],
      imagen: "bg-[url('/vertical.jpg')]" 
    },
    { 
      id: '5', 
      nombre: 'Single Pod', 
      capacidad: 1, 
      precio_extra: 0,
      dimensiones: '2.2 m² de diseño ergonómico',
      descripcion: 'Precisión minimalista para el viajero de negocios. Un asiento que se convierte en una cama plana de 180 grados, ofreciendo el equilibrio perfecto entre trabajo y descanso profundo.',
      amenidades: ['Cama plana 180°', 'Aislamiento acústico pasivo', 'Conectividad satelital'],
      imagen: "bg-[url('/single.jpg')]" 
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24">
      
      {/* HEADER EDITORIAL */}
      <div className="max-w-4xl mx-auto mb-24 text-center">
        <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-6 font-bold">Colección de Habitáculos</div>
        <h1 className="font-serif text-[clamp(40px,6vw,64px)] font-light text-black leading-tight mb-6">
          Santuarios privados <em className="italic text-yellow-600">por encima de las nubes</em>
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-[15px] leading-relaxed">
          Nuestra flota está equipada con configuraciones espaciales que desafían los estándares de la aviación comercial. Elija el entorno que mejor se adapte al propósito de su viaje.
        </p>
      </div>

      {/* LISTADO DE SUITES (Bento/Zig-Zag Layout) */}
      <div className="max-w-6xl mx-auto space-y-32">
        {SUITES_CATALOG.map((suite, index) => {
          const isReversed = index % 2 !== 0;
          const nombreParts = suite.nombre.split(' ');
          const nombrePrincipal = nombreParts[0];
          const nombreSecundario = nombreParts.slice(1).join(' ');

          return (
            <div key={suite.id} className={`flex flex-col lg:flex-row gap-12 lg:gap-20 items-center ${isReversed ? 'lg:flex-row-reverse' : ''}`}>
              
              {/* COLUMNA VISUAL (Imagen) */}
              <div className="w-full lg:w-1/2">
                <Link href={`/suites/${suite.id}`} className="block relative aspect-[4/3] rounded-2xl bg-gray-200 border border-gray-100 shadow-md overflow-hidden group">
                  <div className={`absolute inset-0 ${suite.imagen} bg-cover bg-center mix-blend-multiply opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700 ease-out`}></div>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500"></div>
                  
                  {/* Botón flotante que aparece en Hover */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm text-black px-8 py-3 rounded-full text-[10px] tracking-[0.2em] uppercase font-bold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                    Ver especificaciones
                  </div>
                </Link>
              </div>
              
              {/* COLUMNA DE DATOS */}
              <div className="w-full lg:w-1/2 space-y-6">
                
                {/* Meta-Datos Superiores */}
                <div className="flex items-center gap-4 text-[10px] tracking-[0.25em] uppercase text-gray-400 font-bold border-b border-gray-200 pb-3">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-yellow-600"></span>
                    Máx {suite.capacidad} {suite.capacidad > 1 ? 'Pasajeros' : 'Pasajero'}
                  </span>
                  <span>|</span>
                  <span className="text-gray-500">{suite.dimensiones}</span>
                </div>
                
                {/* Título de la Suite */}
                <h2 className="font-serif text-[42px] font-light text-black leading-none">
                  {nombrePrincipal} <em className="italic text-yellow-600">{nombreSecundario}</em>
                </h2>
                
                {/* Descripción */}
                <p className="text-gray-600 text-[15px] leading-relaxed">
                  {suite.descripcion}
                </p>

                {/* Amenidades Breves */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 pt-2">
                  {suite.amenidades.map((amenidad, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-yellow-600 text-xs">✓</span> {amenidad}
                    </li>
                  ))}
                </ul>
                
                {/* Bloque de Precio y Acción */}
                <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div>
                    <span className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">Costo de Upgrade</span>
                    {suite.precio_extra === 0 ? (
                      <span className="text-sm font-bold text-blue-950 tracking-widest uppercase">Incluido en Tarifa</span>
                    ) : (
                      <span className="text-3xl font-light text-black tracking-tight">
                        +${suite.precio_extra.toLocaleString()} <span className="text-sm text-gray-500 font-sans tracking-normal">USD</span>
                      </span>
                    )}
                  </div>

                  <Link 
                    href={`/suites/${suite.id}`}
                    className="text-[11px] tracking-[0.2em] uppercase text-blue-900 border border-blue-900/20 px-8 py-4 rounded-xl hover:bg-blue-900 hover:text-white transition-all duration-300 font-bold"
                  >
                    Detalles técnicos
                  </Link>
                </div>

              </div>
            </div>
          );
        })}
      </div>
      
      {/* CALL TO ACTION FINAL */}
      <div className="mt-32 max-w-4xl mx-auto text-center border-t border-gray-200 pt-20">
        <div className="w-16 h-16 mx-auto border border-yellow-600 rounded-full flex items-center justify-center mb-8">
          <span className="text-yellow-600 text-2xl">✈️</span>
        </div>
        <h3 className="font-serif text-[clamp(28px,4vw,36px)] font-light text-black mb-6 leading-tight">
          Su santuario está listo para el despegue.
        </h3>
        <Link href="/rutas" className="inline-block bg-yellow-600 text-white font-sans text-[11px] tracking-[0.22em] uppercase px-12 py-5 hover:bg-yellow-500 transition-colors shadow-lg font-bold">
          Explorar Rutas Globales
        </Link>
      </div>
    </main>
  );
}