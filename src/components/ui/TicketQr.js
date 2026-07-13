"use client";

import { QRCodeSVG } from 'qrcode.react';

/**
 * Código QR real y único por boleto (antes era un patrón decorativo
 * idéntico para todos los pases). Codifica los datos mínimos para
 * verificar el boleto en control de abordaje.
 */
export default function TicketQr({ value, size = 96 }) {
  return (
    <div
      className="flex items-center justify-center border border-brand-border bg-white p-2 shadow-soft print:border-brand-dark"
      style={{ width: size, height: size }}
    >
      <QRCodeSVG value={value} size={size - 16} fgColor="#1c1917" bgColor="#ffffff" level="M" />
    </div>
  );
}
