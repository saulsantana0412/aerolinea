export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'text-ui uppercase text-brand-goldDark font-bold',
    secondary: 'text-ui uppercase text-brand-dark/65 font-medium',
    service: 'text-ui uppercase text-brand-goldDark font-bold border-b border-brand-border pb-2 inline-block',
  };

  return <span className={`${variants[variant]} ${className}`}>{children}</span>;
}
