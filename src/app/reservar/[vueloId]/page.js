"use client";

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ReservaProvider, useReserva } from './ReservaContext';
import StepIndicator from '@/components/ui/StepIndicator';
import StepNav from '@/components/ui/StepNav';
import LoadingState from '@/components/ui/LoadingState';
import SummaryRow from '@/components/ui/SummaryRow';

import PasoSuite from './components/PasoSuite';
import PasoPasajeros from './components/PasoPasajeros';
import PasoExtras from './components/PasoExtras';
import PasoPago from './components/PasoPago';

const PASOS = [
  { id: 1, titulo: 'Habitáculo' },
  { id: 2, titulo: 'Manifiesto' },
  { id: 3, titulo: 'Inclusiones' },
  { id: 4, titulo: 'Emisión' }
];

// El paso actual también se persiste: junto con el contexto (que guarda
// suite/pasajeros/extras), una recarga accidental devuelve al usuario
// exactamente donde estaba. Si no hay suite guardada, ningún paso avanzado
// es válido y se vuelve al 1.
function leerPasoGuardado(storageKey) {
  if (typeof window === 'undefined') return 1;
  try {
    const paso = Number(sessionStorage.getItem(`${storageKey}-paso`));
    if (!(paso >= 1 && paso <= PASOS.length)) return 1;
    const guardado = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    return guardado.suite ? paso : 1;
  } catch {
    return 1;
  }
}

function AsistenteReserva() {
  const { vueloId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const { vuelo, setVuelo, suite, numPasajeros, subtotal, storageKey } = useReserva();

  const [pasoActual, setPasoActual] = useState(() => leerPasoGuardado(storageKey));
  const [loading, setLoading] = useState(true);
  const [manifiestoValido, setManifiestoValido] = useState(false);
  const pasajerosRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !user) {
      // Se conserva el destino para volver a este vuelo tras iniciar sesión.
      router.push(`/login?next=/reservar/${vueloId}`);
    }
  }, [user, authLoading, router, vueloId]);

  useEffect(() => {
    try {
      sessionStorage.setItem(`${storageKey}-paso`, String(pasoActual));
    } catch {
      // la persistencia del paso es solo una comodidad
    }
  }, [storageKey, pasoActual]);

  useEffect(() => {
    const fetchVuelo = async () => {
      const { data } = await supabase.from('v_buscador_vuelos').select('*').eq('vuelo_id', vueloId).single();
      if (data) setVuelo(data);
      setLoading(false);
    };
    if (vueloId) fetchVuelo();
  }, [vueloId, setVuelo]);

  const avanzarPaso = async () => {
    // El manifiesto (paso 2) guarda su estado validado en el contexto justo
    // antes de avanzar. Se espera el resultado de la validación completa
    // antes de cambiar de paso: si es inválida, nos quedamos en el paso 2
    // para que los mensajes de error por campo sean visibles.
    if (pasoActual === 2) {
      const esValido = await pasajerosRef.current?.submit();
      if (!esValido) return;
    }
    setPasoActual((prev) => Math.min(prev + 1, PASOS.length));
  };
  const retrocederPaso = () => setPasoActual((prev) => Math.max(prev - 1, 1));

  const puedeAvanzar = () => {
    if (pasoActual === 1) return suite !== null;
    if (pasoActual === 2) return manifiestoValido;
    return true;
  };

  if (authLoading || !user || loading) {
    return <LoadingState message="Preparando entorno seguro..." />;
  }

  if (!vuelo) return <p className="mt-20 text-center font-serif text-h2 text-brand-error">Itinerario no encontrado.</p>;

  return (
    <div className="min-h-screen bg-brand-bg px-md pb-16 pt-24 md:px-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-12">

        {/* ENCABEZADO */}
        <div className="border-b border-brand-border pb-8">
          <div className="mb-3 text-ui font-semibold text-brand-goldDark">Proceso de Emisión</div>
          <h1 className="font-serif text-h1 font-light leading-none tracking-tight text-brand-dark">
            Asegure su <em className="italic text-brand-gold">itinerario</em>
          </h1>
        </div>

        {/* STEPPER: fijo durante el scroll para que el usuario siempre ubique en qué paso está */}
        <div className="sticky top-24 z-30 border-b border-brand-border bg-brand-bg/95 py-4 backdrop-blur-sm">
          <StepIndicator steps={PASOS} currentStep={pasoActual} />
        </div>

        {/* LAYOUT PRINCIPAL: FORMULARIO + RECIBO */}
        <div className="flex flex-col items-start gap-12 lg:flex-row">

          {/* Lado Izquierdo: Formularios Dinámicos */}
          <div className="min-h-[400px] w-full lg:w-2/3">
            {pasoActual === 1 && <PasoSuite />}
            {pasoActual === 2 && (
              <PasoPasajeros ref={pasajerosRef} onValidityChange={setManifiestoValido} />
            )}
            {pasoActual === 3 && <PasoExtras />}
            {pasoActual === 4 && <PasoPago onEditarManifiesto={() => setPasoActual(2)} />}
          </div>

          {/* Lado Derecho: Recibo / Resumen Financiero (Sticky) */}
          {/* top mayor que el del stepper (top-24) para que no se solapen al fijarse ambos */}
          <div className="sticky top-[168px] flex w-full flex-col lg:w-1/3">
            <div className="relative border border-brand-border bg-white p-8 shadow-soft">
              {/* Decoración superior tipo ticket */}
              <div className="absolute left-0 top-0 h-1 w-full bg-brand-dark" />

              <h3 className="mb-6 font-serif text-h2 text-brand-dark">Detalle Operativo</h3>

              <div className="mb-8 space-y-4 border-b border-brand-border pb-8 text-small text-brand-dark/60">
                <div className="flex items-center justify-between">
                  <span className="text-ui font-bold text-brand-dark/65">Vuelo</span>
                  <span className="font-serif text-lg text-brand-dark">{vuelo.numero_vuelo}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ui font-bold text-brand-dark/65">Ruta</span>
                  <span className="font-medium">{vuelo.origen_iata} — {vuelo.destino_iata}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ui font-bold text-brand-dark/65">Salida</span>
                  <span className="font-medium">
                    {new Date(vuelo.fecha_salida).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Cálculos Dinámicos: la tarifa base es por pasajero */}
              <div className="mb-8 space-y-4">
                <SummaryRow
                  label={`Tarifa Base (x${numPasajeros()})`}
                  value={`$${(Number(vuelo.tarifa_base) * numPasajeros()).toLocaleString()}`}
                />
                {suite && (
                  <div className="flex justify-between text-small text-brand-gold">
                    <span>Suite {suite.codigo}</span>
                    <span>+${Number(suite.precio_extra).toLocaleString()}</span>
                  </div>
                )}

                <SummaryRow
                  className="mt-4"
                  label="Subtotal Estimado"
                  value={<>${subtotal().toLocaleString()} <span className="font-sans text-small tracking-normal text-brand-dark/65">USD</span></>}
                  emphasis
                />
              </div>

              {/* Controles de Navegación */}
              {pasoActual < PASOS.length && (
                <StepNav
                  totalSteps={PASOS.length}
                  currentStep={pasoActual}
                  onNext={avanzarPaso}
                  onPrev={retrocederPaso}
                  canNext={puedeAvanzar()}
                />
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function PaginaReservaOrquestador() {
  return (
    <ReservaProvider>
      <AsistenteReserva />
    </ReservaProvider>
  );
}