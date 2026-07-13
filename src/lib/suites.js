// Fuente única de verdad para el catálogo de suites.
// El id es la clave de mapeo — NUNCA se infiere por el nombre (evita bugs de imagen incorrecta).

export const SUITES_CATALOG = [
  {
    id: '1',
    nombre: 'First Class Residence',
    capacidad: 2,
    precio_extra: 800,
    dimensiones: '4.2 m² de espacio privado continuo',
    configuracion: 'Cama doble independiente + Sala de estar',
    descripcion: 'El pináculo del lujo aeronáutico transcontinental. Una habitación privada completa con cama doble, sala de estar independiente, y un nivel de privacidad sin precedentes en la aviación comercial.',
    tagline: 'El pináculo del lujo aeronáutico transcontinental.',
    amenidades: ['Ducha privada en vuelo', 'Mayordomo personal', 'Catering Chef Michelin', 'Cancelación flexible ilimitada'],
    imagen: '/first.png',
    imagenClass: "bg-[url('/first.png')]",
  },
  {
    id: '2',
    nombre: 'Family Suite',
    capacidad: 4,
    precio_extra: 400,
    dimensiones: '5.5 m² optimizados para grupos',
    configuracion: 'Cuatro asientos configurables en modo comedor o descanso',
    descripcion: 'Diseñada para mantener unida a la familia. Cuatro asientos configurables que se transforman en un área de comedor compartida o en un espacio de descanso interconectado.',
    tagline: 'Un espacio pensado para viajar en familia sin perder cercanía.',
    amenidades: ['Mesa de comedor central', 'Pantallas cuádruples sincronizadas', 'Acceso prioritario familiar', 'Menú infantil incluido'],
    imagen: '/family.png',
    imagenClass: "bg-[url('/family.png')]",
  },
  {
    id: '3',
    nombre: 'Honeymoon Suite',
    capacidad: 2,
    precio_extra: 250,
    dimensiones: '3.1 m² optimizados para parejas',
    configuracion: 'Dos asientos convertibles acoplados en cama doble',
    descripcion: 'Íntima y cálida. Dos asientos centrales que se fusionan en una cama doble ininterrumpida, permitiendo compartir cada momento de la travesía con quien más quieres.',
    tagline: 'Un espacio íntimo compartido por encima de las nubes.',
    amenidades: ['Divisor de privacidad retráctil', 'Doble pantalla 32"', 'Vinos y champán ilimitados', 'Acceso prioritario a lounges VIP'],
    imagen: '/honeymoon.png',
    imagenClass: "bg-[url('/honeymoon.png')]",
  },
  {
    id: '4',
    nombre: 'Vertical Sleeper Pod',
    capacidad: 1,
    precio_extra: 150,
    dimensiones: '1.8 m² de diseño vertical',
    configuracion: 'Soporte ergonómico semi-vertical con gravedad reducida',
    descripcion: 'Ingeniería espacial avanzada. Un soporte ergonómico que permite descansar en una posición semi-vertical con gravedad cero, reduciendo la fatiga en vuelos ultralargos.',
    tagline: 'Diseño vertical para maximizar el descanso en vuelos ultralargos.',
    amenidades: ['Soporte anti-gravedad', 'Masaje lumbar integrado', 'Abordaje express', 'Conectividad satelital'],
    imagen: '/vertical.png',
    imagenClass: "bg-[url('/vertical.png')]",
  },
  {
    id: '5',
    nombre: 'Single Pod',
    capacidad: 1,
    precio_extra: 0,
    dimensiones: '2.2 m² individuales de diseño ergonómico',
    configuracion: 'Asiento-cama totalmente plano (180°)',
    descripcion: 'Precisión minimalista para el viajero de negocios. Un asiento que se convierte en una cama plana de 180 grados, ofreciendo el equilibrio perfecto entre trabajo y descanso profundo.',
    tagline: 'Privacidad absoluta optimizada para el rendimiento y el descanso corporativo.',
    amenidades: ['Cama plana 180°', 'Aislamiento acústico pasivo', 'Conectividad satelital', 'Menú a la carta pre-ordenado'],
    imagen: '/single.png',
    imagenClass: "bg-[url('/single.png')]",
  },
];

// Helper: obtiene una suite del catálogo local por id (fallback visual/estático).
export function getSuiteMetaById(id) {
  return SUITES_CATALOG.find((s) => String(s.id) === String(id)) ?? null;
}