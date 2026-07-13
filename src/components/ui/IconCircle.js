export default function IconCircle({ children, size = 'md', isHoverable = false }) {
  const sizes = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-16 h-16',
  };

  const hoverClass = isHoverable ? 'group-hover:scale-110 transition-transform duration-500' : '';

  return (
    <div className={`${sizes[size]} rounded-full bg-white border border-brand-border flex items-center justify-center text-brand-gold shadow-soft ${hoverClass}`}>
      {children}
    </div>
  );
}
