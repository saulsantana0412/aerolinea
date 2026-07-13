"use client";

import { useState, forwardRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * FormField
 * - Muestra estado de error (borde + mensaje) reservando siempre el mismo
 *   espacio vertical, para que aparecer/desaparecer un error no mueva el layout.
 * - Si type="password", incluye botón para mostrar/ocultar el valor.
 */
const FormField = forwardRef(function FormField(
  {
    label,
    name,
    type = 'text',
    required,
    value,
    onChange,
    onBlur,
    error,
    helperText,
    autoComplete,
    options,
    placeholder,
    ...rest
  },
  ref
) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const isSelect = Array.isArray(options);
  const inputType = isPassword ? (visible ? 'text' : 'password') : type;

  const sharedFieldClasses = `w-full border bg-transparent p-md text-body text-brand-dark placeholder:text-brand-dark/30 outline-none transition-colors duration-300 ${
    error ? 'border-brand-error focus:border-brand-error' : 'border-brand-border focus:border-brand-gold'
  }`;

  return (
    <div className="w-full">
      <label
        htmlFor={name}
        className="mb-sm flex items-baseline justify-between text-ui font-bold text-brand-dark"
      >
        {label}
      </label>

      <div className="relative">
        {isSelect ? (
          <select
            ref={ref}
            id={name}
            name={name}
            required={required}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
            className={`${sharedFieldClasses} cursor-pointer`}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            ref={ref}
            id={name}
            name={name}
            type={inputType}
            required={required}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
            className={`${sharedFieldClasses} ${isPassword ? 'pr-10' : ''}`}
            {...rest}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            tabIndex={-1}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-md top-1/2 -translate-y-1/2 text-brand-dark/40 transition-colors hover:text-brand-gold"
          >
            {visible ? <Eye size={18} strokeWidth={1.6} /> : <EyeOff size={18} strokeWidth={1.6} />}
          </button>
        )}
      </div>

      {/* Espacio reservado: evita que aparecer/ocultar el error mueva el resto del formulario */}
      <div className="mt-xs min-h-[18px]">
        {error ? (
          <p id={`${name}-error`} className="text-small font-medium text-brand-error">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-small text-brand-dark/50">{helperText}</p>
        ) : null}
      </div>
    </div>
  );
});

export default FormField;