"use client";

import Button from './Button';
import Card from './Card';
import TicketIcon from '../icons/TicketIcon';

export default function EmptyState({
  icon = <TicketIcon className="w-6 h-6" />,
  title,
  description,
  actionText,
  actionHref,
  className = ''
}) {
  return (
    <Card className={`text-center py-32 ${className}`}>
      {icon && (
        <div className="w-16 h-16 mx-auto bg-brand-bg rounded-full flex items-center justify-center mb-6 border border-brand-border text-brand-dark/65">
          {icon}
        </div>
      )}

      {title && (
        <h2 className="font-serif text-h2 text-brand-dark mb-2">
          {title}
        </h2>
      )}

      {description && (
        <p className="text-small text-brand-dark/60 mb-8 tracking-wide">
          {description}
        </p>
      )}

      {actionText && actionHref && (
        <Button href={actionHref}>{actionText}</Button>
      )}
    </Card>
  );
}
