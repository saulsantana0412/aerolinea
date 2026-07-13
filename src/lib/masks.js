// Máscaras de formato en vivo para campos que lo necesitan (tarjeta, vencimiento,
// CVC, teléfono, pasaporte). Todas reciben el valor crudo del input y devuelven
// el valor ya formateado para volver a asignar al campo.

export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCVC(value) {
  return value.replace(/\D/g, '').slice(0, 4);
}

export function formatPassport(value) {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 9);
}

export function formatPhone(value) {
  const hasPlus = value.trim().startsWith('+');
  const digits = value.replace(/\D/g, '').slice(0, 15);
  if (!digits) return hasPlus ? '+' : '';

  if (hasPlus) {
    // Asumimos un código de país de 1 a 3 dígitos cuando el usuario escribe "+".
    const ccLength = digits.length > 10 ? digits.length - 10 : 1;
    const cc = digits.slice(0, ccLength);
    const resto = digits.slice(ccLength);
    const partes = [resto.slice(0, 3), resto.slice(3, 6), resto.slice(6, 10)].filter(Boolean);
    return `+${cc}${partes.length ? ' ' + partes.join(' ') : ''}`;
  }

  const partes = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean);
  return partes.join(' ');
}
