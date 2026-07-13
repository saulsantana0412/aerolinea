"use client";

import { useState } from 'react';
import FormField from './ui/FormField';
import { formatCardNumber, formatExpiry, formatCVC } from '@/lib/masks';

/**
 * Formulario de tarjeta (simulado, no procesa pagos reales) compartido por
 * PasoPago (nueva reserva) y la liquidación de saldo en Mis Itinerarios.
 * Reporta al padre si todos los campos están completos vía onValidityChange,
 * para que el botón de pago solo se habilite cuando el usuario ingresó algo.
 */
export default function PaymentForm({ onValidityChange }) {
  const [datos, setDatos] = useState({ nombre: '', numero: '', vencimiento: '', cvc: '' });

  const set = (campo, mask) => (e) => {
    const valor = mask ? mask(e.target.value) : e.target.value;
    const next = { ...datos, [campo]: valor };
    setDatos(next);
    onValidityChange?.(Object.values(next).every((v) => v.trim().length > 0));
  };

  return (
    <div className="space-y-6 mb-10">
      <FormField
        label="Nombre en la tarjeta"
        name="nombreTarjeta"
        autoComplete="cc-name"
        placeholder="JUAN PEREZ"
        value={datos.nombre}
        onChange={set('nombre')}
      />
      <FormField
        label="Número de tarjeta premium"
        name="numeroTarjeta"
        autoComplete="cc-number"
        inputMode="numeric"
        placeholder="4242 4242 4242 4242"
        value={datos.numero}
        onChange={set('numero', formatCardNumber)}
      />
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Vencimiento"
          name="vencimiento"
          autoComplete="cc-exp"
          inputMode="numeric"
          placeholder="MM/AA"
          value={datos.vencimiento}
          onChange={set('vencimiento', formatExpiry)}
        />
        <FormField
          label="CVC"
          name="cvc"
          type="password"
          autoComplete="cc-csc"
          inputMode="numeric"
          placeholder="***"
          value={datos.cvc}
          onChange={set('cvc', formatCVC)}
        />
      </div>
    </div>
  );
}
