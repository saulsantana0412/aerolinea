/**
 * Fila "etiqueta a la izquierda, valor a la derecha" repetida en todos los
 * resúmenes financieros del sitio (reservar, pago, desglose de itinerario).
 */
export default function SummaryRow({ label, value, emphasis = false, size = 'small', className = '' }) {
  if (emphasis) {
    return (
      <div className={`flex items-end justify-between border-t border-brand-border pt-6 ${className}`}>
        <span className="text-ui font-bold uppercase text-brand-dark/65">{label}</span>
        <span className="text-h2 font-light text-brand-dark">{value}</span>
      </div>
    );
  }

  const textSize = size === 'body' ? 'text-body' : 'text-small';

  return (
    <div className={`flex justify-between ${textSize} ${className}`}>
      <span className="text-brand-dark/60">{label}</span>
      <span className="font-medium text-brand-dark">{value}</span>
    </div>
  );
}
