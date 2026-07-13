import Button from './Button';

export default function PageHeader({
  badge,
  title,
  subtitle,
  description,
  actionText,
  actionHref,
  action,
  className = ''
}) {
  return (
    <header className={`mb-16 border-b border-brand-border pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 ${className}`}>
      <div>
        {badge && (
          <div className="text-ui text-brand-goldDark mb-3 font-semibold uppercase">
            {badge}
          </div>
        )}
        <h1 className="font-serif text-[clamp(32px,5vw,48px)] font-light text-brand-dark leading-none tracking-tight">
          {title}
          {subtitle && <em className="italic text-brand-gold block">{subtitle}</em>}
        </h1>
        {description && (
          <p className="text-small text-brand-dark/65 mt-3 max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {(actionText || action) && (
        <div>
          {actionText && actionHref ? (
            <Button href={actionHref} variant="secondary">{actionText}</Button>
          ) : (
            action
          )}
        </div>
      )}
    </header>
  );
}
