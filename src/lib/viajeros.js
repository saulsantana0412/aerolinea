import { supabase } from '@/lib/supabase';

/**
 * Viajeros que el usuario ya registró en reservas anteriores, con sus datos
 * completos (pasaporte, nacimiento, nacionalidad, contacto), deduplicados
 * por pasaporte. Se usan para autollenar el manifiesto de una nueva reserva
 * y para listarlos en el perfil.
 */
export async function obtenerViajerosFrecuentes(usuarioId) {
  if (!usuarioId) return [];

  const { data: historial, error } = await supabase
    .from('v_pasajeros_reserva')
    .select('pasajero_id')
    .eq('usuario_id', usuarioId);
  if (error || !historial?.length) return [];

  const ids = [...new Set(historial.map((h) => h.pasajero_id))];
  const { data: pasajeros, error: errPax } = await supabase
    .from('pasajeros')
    .select('*')
    .in('id', ids);
  if (errPax || !pasajeros) return [];

  const porPasaporte = new Map();
  pasajeros.forEach((p) => porPasaporte.set(p.pasaporte, p));
  return [...porPasaporte.values()].sort((a, b) => a.nombres.localeCompare(b.nombres));
}
