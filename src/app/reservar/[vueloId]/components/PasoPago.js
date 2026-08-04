"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useReserva } from '../ReservaContext';
import Button from '@/components/ui/Button';
import SummaryRow from '@/components/ui/SummaryRow';
import PaymentForm from '@/components/PaymentForm';
import CheckIcon from '@/components/icons/CheckIcon';
import { formatMoney } from '@/lib/format';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const PORCENTAJE_DEPOSITO = 0.2;

// Traduce los fallos más comunes de Supabase a algo accionable. Antes todos
// los errores mostraban el mismo texto genérico y no había forma de saber
// qué había pasado (una FK faltante dejó el pago roto sin ninguna pista).
function mensajeError(error) {
  const codigo = error?.code;
  if (codigo === '23503') return 'Su perfil de cliente no está completo. Cierre sesión y vuelva a entrar.';
  if (codigo === '23505') return 'Esta reserva ya fue registrada. Revise Mis Itinerarios.';
  if (codigo === '42501') return 'No tiene permisos para completar esta operación.';
  if (error?.message?.includes('Capacidad máxima')) return 'La suite no admite tantos pasajeros.';
  return 'Contacte a su asesor si el problema persiste.';
}

export default function PasoPago({ onEditarManifiesto }) {
  const { vuelo, suite, pasajeros, extras, subtotal, limpiarReserva } = useReserva();
  const [procesando, setProcesando] = useState(false);
  const [accionActiva, setAccionActiva] = useState(null); // 'pagar' | 'deposito'
  const [reservaExitosa, setReservaExitosa] = useState(null);
  const [confirmacionPendiente, setConfirmacionPendiente] = useState(false);
  const [datosPagoValidos, setDatosPagoValidos] = useState(false);

  const totalFinal = subtotal() * 1.18; // ITBIS
  const montoDeposito = totalFinal * PORCENTAJE_DEPOSITO;

  // Revalida que la suite siga libre justo antes de crear la reserva: la
  // disponibilidad se leyó al entrar al paso 1 y otro cliente pudo haberla
  // tomado mientras se llenaba el manifiesto.
  const suiteSigueDisponible = async () => {
    const { data, error } = await supabase
      .from('v_disponibilidad_suites')
      .select('estado')
      .eq('vuelo_id', vuelo.vuelo_id)
      .eq('suite_id', suite.suite_id)
      .single();
    if (error) throw error;
    return data?.estado !== 'Ocupada';
  };

  // Crea la reserva y todas sus filas relacionadas (suite, pasajeros, boletos,
  // extras). Se reutiliza tanto para la emisión completa como para la reserva
  // con depósito; solo cambia el estado inicial y el pago que se registra.
  const crearReserva = async (estadoInicial) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: reserva, error: errReserva } = await supabase
      .from('reservas')
      .insert([{ usuario_id: user?.id || null, estado: estadoInicial }])
      .select('id, codigo_pnr')
      .single();
    if (errReserva) throw errReserva;

    const { data: reservaSuite, error: errRs } = await supabase
      .from('reservas_suite')
      .insert([{ reserva_id: reserva.id, vuelo_id: vuelo.vuelo_id, suite_id: suite.suite_id, precio_suite: suite.precio_extra }])
      .select('id')
      .single();
    if (errRs) throw errRs;

    for (const p of pasajeros) {
      const { data: pax, error: errPax } = await supabase
        .from('pasajeros')
        .upsert(
          {
            nombres: p.nombres,
            apellidos: p.apellidos,
            pasaporte: p.pasaporte,
            fecha_nacimiento: p.fecha_nacimiento,
            nacionalidad_id: p.nacionalidad_id || null,
            email_contacto: p.email_contacto || null,
            telefono_contacto: p.telefono_contacto || null,
          },
          { onConflict: 'pasaporte' }
        )
        .select('id')
        .single();
      if (errPax) throw errPax;

      const { error: errBoleto } = await supabase
        .from('boletos')
        .insert([{ reserva_suite_id: reservaSuite.id, pasajero_id: pax.id, tarifa_final: vuelo.tarifa_base }]);
      if (errBoleto) throw errBoleto;
    }

    if (extras.length > 0) {
      const payloadExtras = extras.map((e) => ({
        reserva_id: reserva.id,
        servicio_id: e.id,
        precio_total: e.tipo_cobro === 'Por Pasajero' ? e.precio * pasajeros.length : e.precio,
      }));
      const { error: errExtras } = await supabase.from('reservas_servicios').insert(payloadExtras);
      if (errExtras) throw errExtras;
    }

    return reserva;
  };

  const handlePagar = async () => {
    setProcesando(true);
    setAccionActiva('pagar');
    try {
      if (!(await suiteSigueDisponible())) {
        toast.error('La suite ya no está disponible', { description: 'Otro pasajero la reservó hace un momento. Elija otro habitáculo.' });
        return;
      }

      // Simula el tiempo de autorización con el banco (sitio de demostración).
      await sleep(1800);

      const reserva = await crearReserva('Pagada');

      const { error: errPago } = await supabase
        .from('pagos')
        .insert([{ reserva_id: reserva.id, monto: totalFinal, metodo: 'Tarjeta Premium', estado: 'Completado' }]);
      if (errPago) throw errPago;

      limpiarReserva();
      toast.success('Emisión confirmada', { description: `Localizador: ${reserva.codigo_pnr}` });
      setConfirmacionPendiente(false);
      setReservaExitosa(reserva.codigo_pnr);
    } catch (error) {
      console.error('Error al emitir la reserva:', error);
      toast.error('Error al procesar emisión segura', { description: mensajeError(error) });
    } finally {
      setProcesando(false);
      setAccionActiva(null);
    }
  };

  const handleReservarConDeposito = async () => {
    setProcesando(true);
    setAccionActiva('deposito');
    try {
      if (!(await suiteSigueDisponible())) {
        toast.error('La suite ya no está disponible', { description: 'Otro pasajero la reservó hace un momento. Elija otro habitáculo.' });
        return;
      }

      await sleep(1800);

      const reserva = await crearReserva('Pendiente');

      const { error: errPago } = await supabase
        .from('pagos')
        .insert([{ reserva_id: reserva.id, monto: montoDeposito, metodo: 'Tarjeta Premium', estado: 'Completado' }]);
      if (errPago) throw errPago;

      limpiarReserva();
      toast.success('Reserva confirmada con depósito', { description: `Localizador: ${reserva.codigo_pnr}` });
      setConfirmacionPendiente(true);
      setReservaExitosa(reserva.codigo_pnr);
    } catch (error) {
      console.error('Error al reservar con depósito:', error);
      toast.error('Error al procesar el depósito', { description: mensajeError(error) });
    } finally {
      setProcesando(false);
      setAccionActiva(null);
    }
  };

  if (reservaExitosa) {
    return (
      <div className="relative overflow-hidden border border-brand-border bg-white p-16 text-center">
        <div className="absolute left-0 top-0 h-2 w-full bg-brand-gold" />
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-brand-gold text-brand-gold">
          <CheckIcon className="h-8 w-8" />
        </div>
        <h2 className="mb-4 font-serif text-h1 text-brand-dark">
          {confirmacionPendiente ? 'Reserva Asegurada' : 'Emisión Confirmada'}
        </h2>
        <p className="mb-12 text-brand-dark/60">
          {confirmacionPendiente
            ? 'Su habitáculo ha sido apartado con un depósito. Complete el saldo restante desde su portal privado antes de la fecha de salida.'
            : 'Su habitáculo privado ha sido garantizado y sellado.'}
        </p>

        <div className="mb-12 inline-block border border-brand-border bg-brand-bg p-8">
          <p className="mb-2 text-ui font-bold uppercase tracking-[0.3em] text-brand-dark/65">
            Localizador de Reserva (PNR)
          </p>
          <p className="font-sans text-5xl font-black tracking-widest text-brand-dark">{reservaExitosa}</p>
        </div>

        {confirmacionPendiente && (
          <div className="mb-12 flex justify-center">
            <Button href="/mis-viajes" variant="secondary">
              Ver en Mis Itinerarios
            </Button>
          </div>
        )}

        <p className="text-small text-brand-dark/65">La bitácora oficial ha sido enviada al manifiesto principal.</p>
      </div>
    );
  }

  return (
    <div className="border border-brand-border bg-white p-8 md:p-xl">
      <h2 className="mb-10 font-serif text-h1 text-brand-dark">Revisión Final</h2>

      {/* Manifiesto de solo lectura: última oportunidad de detectar un error
          de identidad antes de emitir los boletos */}
      <div className="mb-10 border border-brand-border bg-brand-bg p-6 md:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-ui font-bold uppercase text-brand-goldDark">Manifiesto de Viaje</h3>
          {onEditarManifiesto && (
            <Button type="button" variant="ghost" size="sm" onClick={onEditarManifiesto}>
              Editar manifiesto
            </Button>
          )}
        </div>
        <ul className="space-y-3">
          {pasajeros.map((p, i) => (
            <li key={`${p.pasaporte}-${i}`} className="flex flex-col justify-between gap-1 border-b border-brand-border pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center">
              <span className="font-serif text-body text-brand-dark">
                {i + 1}. {p.nombres} {p.apellidos}
                {i === 0 && <span className="ml-2 text-ui uppercase text-brand-dark/50">Titular</span>}
              </span>
              <span className="font-sans text-small tracking-widest text-brand-dark/65">{p.pasaporte}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-10 space-y-6 text-body">
        <div className="flex justify-between border-b border-brand-border pb-4">
          <span className="text-brand-dark/60">Tarifa de Flota (x{pasajeros.length})</span>
          <span className="font-medium text-brand-dark">${formatMoney(Number(vuelo.tarifa_base) * pasajeros.length)}</span>
        </div>
        <div className="flex justify-between border-b border-brand-border pb-4">
          <span className="text-brand-dark/60">Upgrade de Habitáculo ({suite.codigo})</span>
          <span className="font-medium text-brand-dark">${formatMoney(suite.precio_extra)}</span>
        </div>
        {extras.map((extra) => (
          <div key={extra.id} className="flex justify-between border-b border-brand-border pb-4 text-brand-gold">
            <span>Servicio VIP: {extra.nombre}</span>
            <span className="font-medium">
              ${formatMoney(extra.tipo_cobro === 'Por Pasajero' ? extra.precio * pasajeros.length : extra.precio)}
            </span>
          </div>
        ))}
      </div>

      <div className="mb-10 border border-brand-border bg-brand-bg p-8 space-y-3">
        <SummaryRow size="body" label="Subtotal Operativo" value={`$${formatMoney(subtotal())}`} />
        <SummaryRow size="body" label="Impuestos Gubernamentales (18%)" value={`$${formatMoney(subtotal() * 0.18)}`} />
        <SummaryRow
          label="Total a Debitar"
          value={<>${formatMoney(totalFinal)} <span className="font-sans text-sm font-normal tracking-normal text-brand-dark/60">USD</span></>}
          emphasis
        />
      </div>

      <PaymentForm onValidityChange={setDatosPagoValidos} />

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={!datosPagoValidos || procesando}
        onClick={handlePagar}
        isLoading={procesando && accionActiva === 'pagar'}
        loadingText="Procesando Encriptación..."
      >
        Autorizar y Emitir Boleto (${formatMoney(totalFinal)})
      </Button>

      <div className="my-6 flex items-center gap-4 text-ui uppercase text-brand-dark/40">
        <span className="h-px flex-1 bg-brand-border" /> o <span className="h-px flex-1 bg-brand-border" />
      </div>

      <Button
        variant="secondary"
        size="lg"
        fullWidth
        disabled={!datosPagoValidos || procesando}
        onClick={handleReservarConDeposito}
        isLoading={procesando && accionActiva === 'deposito'}
        loadingText="Procesando Depósito..."
      >
        Reservar con Depósito (${formatMoney(montoDeposito)})
      </Button>
      <p className="mt-3 text-center text-small text-brand-dark/60">
        Aparte su habitáculo ahora con un {Math.round(PORCENTAJE_DEPOSITO * 100)}% de depósito y liquide el
        saldo restante más adelante desde su portal privado.
      </p>
    </div>
  );
}
