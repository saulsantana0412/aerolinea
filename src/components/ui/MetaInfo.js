export default function MetaInfo({ items = [], className = '' }) {
  return (
    <div className={`flex items-center gap-4 text-ui text-brand-dark/65 font-bold border-b border-brand-border pb-3 uppercase ${className}`}>
      {items.map((item, index) => (
        <span key={index}>
          {item.icon && <span className="inline-block">{item.icon}</span>}
          {item.label}
          {index < items.length - 1 && <span className="ml-4">|</span>}
        </span>
      ))}
    </div>
  );
}
