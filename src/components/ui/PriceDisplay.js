export default function PriceDisplay({ price, label = 'Costo de Upgrade', prefix = '+', suffix = 'USD', variant = 'default' }) {
  if (price === 0) {
    return <span className="text-ui font-bold text-brand-dark uppercase">Incluido en Tarifa</span>;
  }

  const variants = {
    default: 'text-3xl font-light text-brand-dark tracking-tight',
    small: 'text-2xl font-light text-brand-dark',
    large: 'text-3xl font-light text-brand-dark',
    inline: 'text-[20px] font-light text-brand-dark tracking-tight',
  };

  return (
    <div className={variant === 'inline' ? '' : undefined}>
      {label && <span className="block text-ui text-brand-dark/65 mb-1 uppercase">{label}</span>}
      <span className={variants[variant]}>
        {prefix}${typeof price === 'number' ? price.toLocaleString() : price}{' '}
        <span className="text-sm text-brand-dark/65 font-sans tracking-normal">{suffix}</span>
      </span>
    </div>
  );
}
