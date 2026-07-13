import { z } from 'zod';
import { isValidPhoneNumber } from 'libphonenumber-js';

// País por defecto asumido cuando el usuario no escribe un código de país
// explícito (+1, +34, etc). Ajusta esto si tus clientes son mayormente de
// otro país.
export const PAIS_TELEFONO_DEFECTO = 'DO';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Formato genérico de pasaporte: 6-9 caracteres alfanuméricos. No existe un
// estándar único entre países, así que esta es una regla razonable; ajústala
// si tus pasajeros son mayormente de un país con formato distinto.
const PASAPORTE_RE = /^[A-Z0-9]{6,9}$/i;

function esFechaNacimientoValida(valor) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return false;

  const hoy = new Date();
  if (fecha > hoy) return false; // no puede haber nacido en el futuro

  const edadEnAnios = (hoy - fecha) / (1000 * 60 * 60 * 24 * 365.25);
  return edadEnAnios >= 0 && edadEnAnios <= 120;
}

export const pasajeroSchema = z.object({
  nombres: z.string().trim().min(2, 'Ingresa el nombre completo.'),
  apellidos: z.string().trim().min(2, 'Ingresa el apellido completo.'),
  pasaporte: z
    .string()
    .trim()
    .min(1, 'Ingresa el número de pasaporte.')
    .regex(PASAPORTE_RE, 'Formato inválido: 6 a 9 caracteres alfanuméricos.')
    .transform((v) => v.toUpperCase()),
  fecha_nacimiento: z
    .string()
    .min(1, 'Selecciona la fecha de nacimiento.')
    .refine(esFechaNacimientoValida, 'Ingresa una fecha de nacimiento válida.'),
  // FK a la tabla `paises`; se transforma a número porque la columna en BD es
  // un id entero, mientras que el <select> siempre entrega string.
  nacionalidad_id: z
    .string()
    .min(1, 'Selecciona un país.')
    .transform((v) => Number(v)),
  email_contacto: z.string().optional().default(''),
  telefono_contacto: z.string().optional().default(''),
});

export const pasajerosFormSchema = z
  .object({ pasajeros: z.array(pasajeroSchema).min(1, 'Agrega al menos un pasajero.') })
  .superRefine((data, ctx) => {
    // El correo y teléfono de contacto solo son obligatorios para el titular
    // (viajero índice 0), igual que en la versión anterior.
    const titular = data.pasajeros[0];
    if (!titular) return;

    const email = titular.email_contacto?.trim();
    if (!email) {
      ctx.addIssue({
        path: ['pasajeros', 0, 'email_contacto'],
        code: z.ZodIssueCode.custom,
        message: 'Ingresa un correo de contacto.',
      });
    } else if (!EMAIL_RE.test(email)) {
      ctx.addIssue({
        path: ['pasajeros', 0, 'email_contacto'],
        code: z.ZodIssueCode.custom,
        message: 'Ingresa un correo válido.',
      });
    }

    const telefono = titular.telefono_contacto?.trim();
    const telefonoValido = telefono && isValidPhoneNumber(telefono, PAIS_TELEFONO_DEFECTO);
    if (!telefonoValido) {
      ctx.addIssue({
        path: ['pasajeros', 0, 'telefono_contacto'],
        code: z.ZodIssueCode.custom,
        message: 'Ingresa un teléfono válido (incluye código de país si no es de RD).',
      });
    }
  });

export function plantillaPasajeros(capacidad, existentes = []) {
  return Array.from({ length: capacidad }, (_, i) => {
    const actual = existentes[i];
    return {
      nombres: actual?.nombres ?? '',
      apellidos: actual?.apellidos ?? '',
      pasaporte: actual?.pasaporte ?? '',
      fecha_nacimiento: actual?.fecha_nacimiento ?? '',
      nacionalidad_id: actual?.nacionalidad_id ? String(actual.nacionalidad_id) : '',
      email_contacto: actual?.email_contacto ?? '',
      telefono_contacto: actual?.telefono_contacto ?? '',
    };
  });
}