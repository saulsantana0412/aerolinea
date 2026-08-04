"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import SummaryRow from '@/components/ui/SummaryRow';
import TicketQr from '@/components/ui/TicketQr';
import PaymentForm from '@/components/PaymentForm';
import ArrowLeftIcon from '@/components/icons/ArrowLeftIcon';
import LockIcon from '@/components/icons/LockIcon';
import DocumentIcon from '@/components/icons/DocumentIcon';
import PlaneIcon from '@/components/icons/PlaneIcon';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Check-in simulado: el estado vive en el navegador (no hay columna en BD).
const leerCheckin = (pnr) => {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(`aureum-checkin-${pnr}`) === 'true';
  } catch {
    return false;
  }
};

export default function DetalleItinerario() {
  const { pnr } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [reserva, setReserva] = useState(null);
  const [boletos, setBoletos] = useState([]);
  const [pagado, setPagado] = useState(0);
  const [loading, setLoading] = useState(true);

  const [mostrarPago, setMostrarPago] = useState(false);
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [datosPagoValidos, setDatosPagoValidos] = useState(false);

  const [confirmandoCancelacion, setConfirmandoCancelacion] = useState(false);
  const [cancelando, setCancelando] = useState(false);

  const [checkinHecho, setCheckinHecho] = useState(() => leerCheckin(pnr));

  const handleCheckin = () => {
    try {
      localStorage.setItem(`aureum-checkin-${pnr}`, 'true');
    } catch {
      // sin almacenamiento disponible: el estado vivirá solo en esta sesión
    }
    setCheckinHecho(true);
    toast.success('Check-in completado', { description: 'Sus pases de abordar están listos para presentar en puerta.' });
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?next=/mis-viajes/${pnr}`);
      return;
    }

    const fetchDetalles = async () => {
      try {
        const { data, error } = await supabase
          .from('v_pasajeros_reserva')
          .select('*')
          .eq('codigo_pnr', pnr);
          
        if (error) throw error;
        
        if (data && data.length > 0) {
          if (data[0].usuario_id !== user?.id) {
            router.push('/mis-viajes');
            return;
          }

          setReserva({
            id: data[0].reserva_id,
            codigo_pnr: data[0].codigo_pnr,
            estado: data[0].estado_reserva,
            total: data[0].total_reserva
          });
          setBoletos(data);

          // Pagos ya registrados (p. ej. el depósito de una reserva
          // pendiente): el saldo a cobrar debe descontarlos.
          const { data: pagos } = await supabase
            .from('pagos')
            .select('monto, estado')
            .eq('reserva_id', data[0].reserva_id);
          const totalPagado = (pagos || [])
            .filter((p) => p.estado === 'Completado')
            .reduce((acc, p) => acc + Number(p.monto), 0);
          setPagado(totalPagado);
        } else {
          setReserva(null);
        }
      } catch (error) {
        console.error("Error al cargar detalles:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && pnr) fetchDetalles();
  }, [user, authLoading, pnr, router]);

  // Saldo real por cobrar: el total menos lo ya pagado (p. ej. un depósito).
  const saldoPendiente = reserva ? Math.max(Number(reserva.total) - pagado, 0) : 0;

  const handleProcesarTransaccion = async () => {
    setProcesandoPago(true);
    try {
      // Simula el tiempo de autorización con el banco (sitio de demostración).
      await sleep(1800);
      const { error: errUpdate } = await supabase.from('reservas').update({ estado: 'Pagada' }).eq('id', reserva.id);
      if (errUpdate) throw errUpdate;
      const { error: errPago } = await supabase.from('pagos').insert([{ reserva_id: reserva.id, monto: saldoPendiente, metodo: 'Tarjeta Premium', estado: 'Completado' }]);
      if (errPago) throw errPago;
      toast.success('Pago procesado con éxito');
      window.location.reload();
    } catch (error) {
      toast.error('Error en el pago seguro', { description: 'Contacte a su asesor si el problema persiste.' });
      setProcesandoPago(false);
    }
  };

  const handleCancelar = async () => {
    setCancelando(true);
    try {
      const { error } = await supabase.from('reservas').update({ estado: 'Cancelada' }).eq('id', reserva.id);
      if (error) throw error;
      toast.success('Reserva cancelada', {
        description: pagado > 0
          ? `Reembolso simulado de $${pagado.toLocaleString(undefined, { minimumFractionDigits: 2 })} emitido a su método de pago.`
          : undefined,
      });
      window.location.reload();
    } catch (error) {
      toast.error('No se pudo cancelar la reserva', { description: 'Intente de nuevo en unos segundos.' });
      setCancelando(false);
      setConfirmandoCancelacion(false);
    }
  };

  const handleDescargarBoletos = () => window.print();

  const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
  const formatearHora = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute:'2-digit' });

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center bg-brand-bg"><p className="text-ui uppercase text-brand-dark/65 font-bold animate-pulse">Desencriptando bóveda...</p></div>;
  if (!reserva) return <div className="min-h-screen flex flex-col items-center justify-center bg-brand-bg"><h2 className="font-serif text-h2 text-brand-dark">Itinerario no encontrado</h2><Button variant="ghost" onClick={() => router.push('/mis-viajes')} className="mt-4">Volver</Button></div>;

  const isPagada = reserva.estado === 'Pagada';
  const isPendiente = reserva.estado === 'Pendiente';
  const isCancelada = reserva.estado === 'Cancelada';

  const vueloInfo = boletos.length > 0 ? boletos[0] : null;

  // Ventana de check-in: desde 24 horas antes de la salida hasta el despegue.
  const ahora = new Date();
  const salida = vueloInfo ? new Date(vueloInfo.fecha_salida) : null;
  const ventanaCheckinAbierta = salida && ahora >= new Date(salida.getTime() - 24 * 60 * 60 * 1000) && ahora < salida;
  const checkinFuturo = salida && ahora < new Date(salida.getTime() - 24 * 60 * 60 * 1000);

  // ==========================
  // VISTA 1: PASARELA DE PAGO
  // ==========================
  if (mostrarPago && isPendiente) {
    return (
      <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md flex items-center justify-center">
        <div className="max-w-xl w-full">
          <Button variant="ghost" onClick={() => setMostrarPago(false)} className="mb-8">
            <ArrowLeftIcon className="w-4 h-4" /> Volver al Itinerario
          </Button>
          <Card padding="none" className="p-8 md:p-12">
            <h2 className="font-serif text-h2 text-brand-dark mb-2">Liquidación de Saldo</h2>
            <p className="text-brand-dark/60 text-small mb-10">Localizador PNR: <span className="font-bold text-brand-dark">{reserva.codigo_pnr}</span></p>
            {/* Resumen Finanzas: descuenta lo ya pagado (depósito) */}
            <div className="bg-brand-bg p-8 border border-brand-border mb-10 space-y-3">
              <SummaryRow label="Subtotal Operativo" value={`$${(Number(reserva.total) / 1.18).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
              <SummaryRow label="Impuestos (18%)" value={`$${(Number(reserva.total) - (Number(reserva.total) / 1.18)).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
              <SummaryRow label="Total de la Reserva" value={`$${Number(reserva.total).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
              {pagado > 0 && (
                <SummaryRow
                  label="Pagado a la fecha (Depósito)"
                  value={<span className="text-brand-gold">-${pagado.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>}
                />
              )}
              <SummaryRow
                label="Saldo a Debitar"
                value={<>${saldoPendiente.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-sm font-sans">USD</span></>}
                emphasis
              />
            </div>
            <PaymentForm onValidityChange={setDatosPagoValidos} />
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!datosPagoValidos}
              onClick={handleProcesarTransaccion}
              isLoading={procesandoPago}
              loadingText="Procesando Encriptación..."
            >
              Pagar y Desbloquear Pases
            </Button>
          </Card>
        </div>
      </main>
    );
  }

  // ==========================
  // VISTA 2: BÓVEDA NORMAL
  // ==========================
  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl print:pt-0 print:bg-white print:px-0">
      <div className="max-w-6xl mx-auto">

        <Button variant="ghost" onClick={() => router.push('/mis-viajes')} className="mb-10 print:hidden">
          <ArrowLeftIcon className="w-4 h-4" /> Volver al Portal Privado
        </Button>

        {/* ENCABEZADO Y PNR MÁS DISCRETO */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
          <div className="flex items-center gap-4">
            <span className="text-ui uppercase text-brand-dark/60 font-semibold">Localizador PNR</span>
            <h1 className="font-sans text-3xl md:text-4xl font-black text-brand-dark tracking-widest">{reserva.codigo_pnr}</h1>
            <StatusBadge status={reserva.estado} />
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            {isPendiente && <Button variant="primary" onClick={() => setMostrarPago(true)} className="animate-pulse">Saldar Cuenta</Button>}

            {/* Check-in: solo con la reserva pagada y la ventana abierta */}
            {isPagada && checkinHecho && (
              <span className="border border-brand-gold/40 bg-brand-goldLight/40 px-4 py-2 text-ui font-bold uppercase tracking-[0.2em] text-brand-goldDark">
                Check-in realizado
              </span>
            )}
            {isPagada && !checkinHecho && ventanaCheckinAbierta && (
              <Button variant="primary" onClick={handleCheckin}>
                Hacer Check-in
              </Button>
            )}
            {isPagada && !checkinHecho && checkinFuturo && (
              <span className="text-ui uppercase text-brand-dark/50">
                Check-in disponible 24 h antes de la salida
              </span>
            )}
          </div>
        </header>

        {/* TABLERO GLOBAL DEL VUELO (Información centralizada) */}
        {vueloInfo && (
          <div className="bg-brand-dark text-white p-8 md:p-12 mb-12 shadow-elevated relative overflow-hidden print:bg-white print:text-black print:border print:border-brand-border print:shadow-none">
            {/* Decal de fondo */}
            <div className="absolute -right-10 -bottom-20 opacity-5 text-[200px] font-black italic pointer-events-none print:hidden">AUREUM</div>

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
              {/* Origen */}
              <div className="text-center md:text-left flex-1">
                <span className="block text-ui uppercase text-white/50 font-bold mb-2 print:text-brand-dark/65">Salida / Depart</span>
                <span className="block text-4xl md:text-5xl font-light mb-1">{vueloInfo.origen_iata}</span>
                <span className="block text-xs uppercase tracking-widest text-white/70 print:text-brand-dark/60">{vueloInfo.origen_ciudad}</span>
                <span className="block text-xl font-serif mt-3 text-brand-gold">{formatearHora(vueloInfo.fecha_salida)}</span>
              </div>

              {/* Conector */}
              <div className="flex flex-col items-center flex-1 px-4">
                <span className="text-ui uppercase text-white/50 mb-2 font-bold print:text-brand-dark/65">Vuelo {vueloInfo.numero_vuelo}</span>
                <div className="w-full border-t border-dashed border-white/20 relative print:border-brand-border">
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-brand-gold print:bg-white print:text-brand-dark">
                    <PlaneIcon className="w-6 h-6" color="currentColor" />
                  </span>
                </div>
                <span className="text-xs font-medium mt-3 print:text-brand-dark">{formatearFecha(vueloInfo.fecha_salida)}</span>
              </div>

              {/* Destino */}
              <div className="text-center md:text-right flex-1">
                <span className="block text-ui uppercase text-white/50 font-bold mb-2 print:text-brand-dark/65">Llegada / Arrive</span>
                <span className="block text-4xl md:text-5xl font-light mb-1">{vueloInfo.destino_iata}</span>
                <span className="block text-xs uppercase tracking-widest text-white/70 print:text-brand-dark/60">{vueloInfo.destino_ciudad}</span>
                <span className="block text-xl font-serif mt-3 text-brand-gold">{formatearHora(vueloInfo.fecha_llegada)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start print:block">
          
          <div className="lg:col-span-8 space-y-6 relative print:w-full">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h2 className="font-serif text-h2 text-brand-dark">Manifiesto de Pasajeros</h2>
              <span className="text-xs font-bold text-brand-dark/65 uppercase tracking-widest">Suite {vueloInfo?.codigo_suite}</span>
            </div>

            {isCancelada && <div className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm bg-white/30 rounded-lg print:hidden"><div className="transform -rotate-12 border-4 border-brand-error text-brand-error text-4xl font-black uppercase tracking-widest p-4 opacity-50">Anulado</div></div>}

            {!isPagada && !isCancelada ? (
              <Card padding="none" className="border-dashed p-12 text-center opacity-70 print:hidden">
                <div className="w-16 h-16 mx-auto bg-brand-bg rounded-full flex items-center justify-center mb-4 border border-brand-border text-brand-dark/65"><LockIcon className="w-6 h-6" /></div>
                <h3 className="font-serif text-xl text-brand-dark mb-2">Pases Bloqueados</h3>
                <p className="text-small text-brand-dark/60">Suelde su cuenta para generar los identificadores de embarque.</p>
              </Card>
            ) : (
              // BOLETOS SIMPLIFICADOS (Solo la persona y el código QR)
              boletos.map((boleto) => {
                const horaAbordaje = new Date(new Date(boleto.fecha_salida).getTime() - 45 * 60000);

                return (
                  <Card key={boleto.boleto_id} padding="none" hoverable className="flex flex-col md:flex-row print:border-brand-dark print:mb-4 print:break-inside-avoid">

                    {/* Info del Pasajero */}
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-brand-border pb-6 mb-6">
                        <div>
                          <div className="text-ui uppercase text-brand-dark/65 font-bold mb-1">Nombre del Pasajero</div>
                          <div className="font-serif text-2xl text-brand-dark uppercase">{boleto.nombres} {boleto.apellidos}</div>
                        </div>
                        <div className="text-left md:text-right">
                          <div className="text-ui uppercase text-brand-dark/65 font-bold mb-1">Pasaporte / ID</div>
                          <div className="font-sans text-lg font-bold text-brand-dark tracking-widest">{boleto.pasaporte}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
                        <div>
                          <span className="block text-ui uppercase text-brand-dark/65 font-bold mb-1">Habitáculo</span>
                          <span className="text-lg font-bold text-brand-gold">{boleto.codigo_suite}</span>
                        </div>
                        <div>
                          <span className="block text-ui uppercase text-brand-dark/65 font-bold mb-1">Hora de Abordaje</span>
                          <span className="text-lg font-medium text-brand-dark">{formatearHora(horaAbordaje)}</span>
                        </div>
                      </div>
                    </div>

                    {/* QR y Control */}
                    <div className="bg-brand-bg p-6 md:p-8 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-brand-border print:bg-white md:w-56">
                      <TicketQr
                        value={`AUREUM-SKY|PNR:${reserva.codigo_pnr}|BOLETO:${boleto.boleto_id}|PASAJERO:${boleto.nombres} ${boleto.apellidos}|SUITE:${boleto.codigo_suite}`}
                        size={96}
                      />
                      {/* El id es un UUID: se muestra un código corto legible */}
                      <div className="mt-3 text-ui tracking-widest text-brand-dark/65 uppercase font-bold text-center">Boleto #{String(boleto.boleto_id).replace(/-/g, '').slice(0, 6).toUpperCase()}</div>
                      {checkinHecho && (
                        <div className="mt-2 border border-brand-gold/40 bg-brand-goldLight/40 px-3 py-1 text-ui font-bold uppercase tracking-[0.2em] text-brand-goldDark">
                          Check-in OK
                        </div>
                      )}
                    </div>

                  </Card>
                );
              })
            )}
          </div>

          {/* RECIBO FINANCIERO */}
          <div className="lg:col-span-4 print:hidden">
            <Card>
              <h3 className="font-serif text-xl text-brand-dark mb-6 border-b border-brand-border pb-4">Desglose Financiero</h3>
              <div className="space-y-4 mb-8">
                <SummaryRow label="Subtotal" value={`$${(Number(reserva.total) / 1.18).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
                <SummaryRow label="Impuestos (18%)" value={`$${(Number(reserva.total) - (Number(reserva.total) / 1.18)).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
                {isPendiente && pagado > 0 && (
                  <SummaryRow
                    label="Pagado a la fecha"
                    value={<span className="text-brand-gold">-${pagado.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>}
                  />
                )}
              </div>
              <div className="bg-brand-bg p-6 border border-brand-border mb-8">
                <SummaryRow
                  label={isPagada ? 'Total Pagado' : isPendiente ? 'Saldo Adeudado' : 'Total'}
                  value={`$${(isPendiente ? saldoPendiente : Number(reserva.total)).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                  emphasis
                  className="border-t-0 pt-0"
                />
              </div>
              <Button variant="secondary" fullWidth disabled={!isPagada || isCancelada} onClick={handleDescargarBoletos}>
                <DocumentIcon className="w-4 h-4" /> Descargar Boletos PDF
              </Button>

              {/* Cancelación: disponible mientras el vuelo no haya partido */}
              {(isPendiente || isPagada) && vueloInfo && new Date(vueloInfo.fecha_salida) > new Date() && (
                <div className="mt-8 border-t border-brand-border pt-6">
                  {!confirmandoCancelacion ? (
                    <>
                      <Button variant="ghost" fullWidth onClick={() => setConfirmandoCancelacion(true)} className="text-brand-error/70 hover:text-brand-error">
                        Cancelar Reserva
                      </Button>
                      <p className="mt-2 text-center text-ui uppercase text-brand-dark/40">
                        Cancelación flexible hasta la salida
                      </p>
                    </>
                  ) : (
                    <div className="border border-brand-error/30 bg-brand-error/5 p-6">
                      <p className="mb-1 text-small font-medium text-brand-dark">¿Cancelar este itinerario?</p>
                      <p className="mb-5 text-small text-brand-dark/60">
                        {pagado > 0
                          ? `Se emitirá un reembolso simulado de $${pagado.toLocaleString(undefined, { minimumFractionDigits: 2 })} a su método de pago.`
                          : 'La suite quedará liberada de inmediato.'}
                      </p>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <Button variant="secondary" size="sm" fullWidth onClick={() => setConfirmandoCancelacion(false)} disabled={cancelando}>
                          Conservar
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          onClick={handleCancelar}
                          isLoading={cancelando}
                          loadingText="Cancelando..."
                          className="bg-brand-error hover:bg-brand-error/80 hover:text-white"
                        >
                          Sí, cancelar
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

        </div>
      </div>
    </main>
  );
}