import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Ingresa tu correo.').email('Ingresa un correo válido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

export const registroSchema = loginSchema.extend({
  nombres: z.string().trim().min(2, 'Ingresa tu nombre.'),
  apellidos: z.string().trim().min(2, 'Ingresa tu apellido.'),
  password: z.string().min(6, 'Debe tener al menos 6 caracteres.'),
});