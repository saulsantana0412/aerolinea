export default function StatusBadge({ status, className = '' }) {
  const statusConfig = {
    'Pagada': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    'Cancelada': { bg: 'bg-brand-error/10', text: 'text-brand-error', border: 'border-brand-error/30' },
    'Pendiente': { bg: 'bg-brand-goldLight/40', text: 'text-brand-goldDark', border: 'border-brand-gold/30' },
    'Programado': { bg: 'bg-brand-dark/5', text: 'text-brand-dark/70', border: 'border-brand-dark/20' },
    'En Progreso': { bg: 'bg-brand-goldLight/40', text: 'text-brand-goldDark', border: 'border-brand-gold/30' },
    'Completado': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    'Error': { bg: 'bg-brand-error/10', text: 'text-brand-error', border: 'border-brand-error/30' },
  };

  const config = statusConfig[status] || statusConfig['Pendiente'];

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-none text-ui uppercase font-bold border ${config.bg} ${config.text} ${config.border} ${className}`}>
      {status}
    </span>
  );
}
