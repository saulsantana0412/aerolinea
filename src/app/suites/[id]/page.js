"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { getSuiteMetaByNombre } from '@/lib/suites';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ArrowLeftIcon from '@/components/icons/ArrowLeftIcon';
import CheckIcon from '@/components/icons/CheckIcon';

export default function DetalleSuite() {
  const { id } = useParams();
  const router = useRouter();
  const [suite, setSuite] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuiteDetalle = async () => {
      const { data, error } = await supabase
        .from('tipos_suite')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) console.error("Error al cargar la suite:", error);
      else setSuite(data);
      setLoading(false);
    };

    if (id) fetchSuiteDetalle();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-brand-bg">
        <p className="text-small font-medium tracking-[0.2em] text-brand-dark/65 uppercase animate-pulse">Cargando especificaciones de cabina...</p>
      </div>
    );
  }

  if (!suite) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-brand-bg p-4">
        <h2 className="font-serif text-h2 text-brand-dark mb-4">Habitáculo no encontrado</h2>
        <Button variant="ghost" onClick={() => router.push('/')}>Volver al inicio</Button>
      </div>
    );
  }

  // Metadatos visuales/descriptivos se mapean por NOMBRE: los ids de
  // `tipos_suite` cambian con cada re-siembra de la BD (una migración ya
  // los re-numeró y este detalle mezclaba datos de dos suites distintas).
  const meta = getSuiteMetaByNombre(suite.nombre);

  const detalles = {
    dimensiones: meta?.dimensiones ?? "Dimensión no especificada",
    configuracion: meta?.configuracion ?? "Configuración estándar",
    amenidades: meta?.amenidades ?? [],
    tagline: meta?.tagline ?? "",
  };

  const imagenSuite = meta?.imagen ?? '/single.png';

  return (
    <main className="min-h-[90vh] bg-brand-bg text-brand-dark py-16 px-md md:px-xl">
      <div className="max-w-7xl mx-auto">

        {/* BOTÓN DE RETORNO */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-10">
          <ArrowLeftIcon className="w-4 h-4" /> Volver a la colección
        </Button>

        {/* SECCIÓN SUPERIOR: TÍTULO EDITORIAL */}
        <header className="border-b border-brand-border pb-10 mb-12">
          <div className="text-ui uppercase text-brand-goldDark mb-3 font-semibold">Configuración de Flota</div>
          <h1 className="font-serif text-h1 font-light text-brand-dark leading-none mb-4 tracking-tight">
            {suite.nombre.split(' ')[0]} <em className="italic font-normal text-brand-gold">{suite.nombre.split(' ').slice(1).join(' ')}</em>
          </h1>
          <p className="text-small text-brand-dark/60 font-medium tracking-[0.02em]">{detalles.tagline}</p>
        </header>

        {/* DISEÑO EN DOS COLUMNAS ASIMÉTRICAS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* COLUMNA IZQUIERDA: IMAGEN REAL DE LA SUITE (5 Columnas) */}
          <div className="lg:col-span-5 w-full">
            <div className="relative aspect-[4/5] w-full rounded-2xl bg-gradient-to-br from-brand-border to-brand-border/70 border border-brand-border shadow-soft overflow-hidden group">
              <div
                className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                style={{ backgroundImage: `url(${imagenSuite})` }}
              />
            </div>
          </div>

          {/* COLUMNA DERECHA: INFORMACIÓN DETALLADA Y ESPECIFICACIONES (7 Columnas) */}
          <div className="lg:col-span-7 space-y-10">

            {/* BLOQUE 1: MÉTRICAS CLAVE EN CALLOUTS */}
            <div className="grid grid-cols-2 gap-4">
              <Card padding="sm">
                <span className="block text-ui uppercase text-brand-dark/65 mb-1">Capacidad Máxima</span>
                <span className="text-2xl font-light text-brand-dark">{suite.capacidad} {suite.capacidad > 1 ? 'Pasajeros' : 'Pasajero'}</span>
              </Card>
              <Card padding="sm">
                <span className="block text-ui uppercase text-brand-dark/65 mb-1">Dimensión Espacial</span>
                <span className="text-body font-medium text-brand-dark block mt-1">{detalles.dimensiones}</span>
              </Card>
            </div>

            {/* BLOQUE 2: DISTRIBUCIÓN E INGENIERÍA DE INTERIORES */}
            <div className="space-y-4">
              <h3 className="text-ui font-bold text-brand-goldDark">Arquitectura del Habitáculo</h3>
              <Card className="space-y-3 text-small text-brand-dark/60">
                <p><strong className="text-brand-dark font-semibold">Disposición de asientos:</strong> {detalles.configuracion}.</p>
                <p>Equipada con controles neumáticos automatizados de última generación, iluminación ambiental adaptativa sincronizada con el huso horario de destino y paneles divisorios con atenuación acústica certificada.</p>
              </Card>
            </div>

            {/* BLOQUE 3: AMENIDADES VIP INCLUIDAS */}
            <div className="space-y-4">
              <h3 className="text-ui font-bold text-brand-goldDark">Servicios e Inclusiones Élite</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-small text-brand-dark/60">
                {detalles.amenidades.map((amenidad, idx) => (
                  <li key={idx}>
                    <Card padding="sm" className="flex items-center gap-3">
                      <CheckIcon className="w-4 h-4 text-brand-gold shrink-0" />
                      {amenidad}
                    </Card>
                  </li>
                ))}
              </ul>
            </div>

            {/* BLOQUE 4: ACCESO COMERCIAL Y RESERVAS */}
            <Card padding="lg" className="border-brand-gold/20 shadow-elevated flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <span className="block text-ui uppercase text-brand-dark/65 mb-1">Costo de Configuración</span>
                <div className="text-brand-dark font-serif">
                  {Number(suite.precio_extra) === 0 ? (
                    <span className="text-body font-bold text-brand-dark tracking-wider">INCLUIDO EN TARIFA BASE</span>
                  ) : (
                    <p className="text-small text-brand-dark/60 font-sans tracking-wide">
                      <span className="text-3xl font-light text-brand-dark tracking-tight">+${Number(suite.precio_extra).toLocaleString()}</span> USD / vuelo
                    </p>
                  )}
                </div>
              </div>

              <Button href="/rutas" fullWidth className="sm:w-auto">
                Buscar vuelos disponibles
              </Button>
            </Card>

          </div>
        </div>

      </div>
    </main>
  );
}