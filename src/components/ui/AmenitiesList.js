"use client";

import CheckIcon from '../icons/CheckIcon';

export default function AmenitiesList({ amenidades = [] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 pt-2">
      {amenidades.map((amenidad, idx) => (
        <li key={idx} className="flex items-center gap-2 text-small text-brand-dark/60">
          <CheckIcon className="h-3.5 w-3.5 shrink-0 text-brand-gold" /> {amenidad}
        </li>
      ))}
    </ul>
  );
}
