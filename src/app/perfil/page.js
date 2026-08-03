"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { obtenerViajerosFrecuentes } from '@/lib/viajeros';
import { toast } from 'sonner';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import FormField from '@/components/ui/FormField';
import SummaryRow from '@/components/ui/SummaryRow';
import { Crown, Users, KeyRound } from 'lucide-react';

// Niveles del programa de lealtad simulado. Las millas se calculan a razón
// de 2 millas por dólar pagado en reservas con estado "Pagada".
const NIVELES = [
  { nombre: 'Oro', desde: 0 },
  { nombre: 'Platino', desde: 10000 },
  { nombre: 'Diamante', desde: 25000 },
];

const MILLAS_POR_DOLAR = 2;

function nivelPorMillas(millas) {
  return [...NIVELES].reverse().find((n) => millas >= n.desde) ?? NIVELES[0];
}

export default function Perfil() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [cargando, setCargando] = useState(true);
  const [viajeros, setViajeros] = useState([]);
  const [millas, setMillas] = useState(0);
  const [totalReservas, setTotalReservas] = useState(0);

  const [passwordNueva, setPasswordNueva] = useState('');
  const [passwordConfirmacion, setPasswordConfirmacion] = useState('');
  const [errorPassword, setErrorPassword] = useState(null);
  const [guardandoPassword, setGuardandoPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?next=/perfil');
      return;
    }
    if (!user) return;

    const fetchDatos = async () => {
      // Historial de reservas para millas: una fila por boleto; se deduplica
      // por reserva para no contar el total varias veces.
      const { data: historial } = await supabase
        .from('v_pasajeros_reserva')
        .select('reserva_id, total_reserva, estado_reserva')
        .eq('usuario_id', user.id);

      const reservasUnicas = new Map();
      (historial || []).forEach((r) => reservasUnicas.set(r.reserva_id, r));
      const pagadas = [...reservasUnicas.values()].filter((r) => r.estado_reserva === 'Pagada');
      setTotalReservas(reservasUnicas.size);
      setMillas(Math.round(pagadas.reduce((acc, r) => acc + Number(r.total_reserva), 0) * MILLAS_POR_DOLAR));

      setViajeros(await obtenerViajerosFrecuentes(user.id));
      setCargando(false);
    };
    fetchDatos();
  }, [user, authLoading, router]);

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    if (passwordNueva.length < 6) {
      setErrorPassword('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (passwordNueva !== passwordConfirmacion) {
      setErrorPassword('Las contraseñas no coinciden.');
      return;
    }
    setErrorPassword(null);
    setGuardandoPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordNueva });
      if (error) throw error;
      toast.success('Contraseña actualizada');
      setPasswordNueva('');
      setPasswordConfirmacion('');
    } catch {
      setErrorPassword('No se pudo actualizar la contraseña. Intente de nuevo.');
    } finally {
      setGuardandoPassword(false);
    }
  };

  if (authLoading || !user || cargando) {
    return <LoadingState message="Abriendo su perfil privado..." />;
  }

  const nivel = nivelPorMillas(millas);
  const siguienteNivel = NIVELES.find((n) => n.desde > millas);
  const progresoNivel = siguienteNivel
    ? Math.min(100, Math.round((millas / siguienteNivel.desde) * 100))
    : 100;

  const nombres = user.user_metadata?.nombres || '';
  const apellidos = user.user_metadata?.apellidos || '';
  const miembroDesde = new Date(user.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          badge="Portal Privado"
          title="Mi"
          subtitle="Perfil"
          actionText="Ver mis itinerarios"
          actionHref="/mis-viajes"
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

          {/* CUENTA */}
          <Card>
            <h2 className="mb-6 border-b border-brand-border pb-4 font-serif text-h2 text-brand-dark">
              Datos de la Cuenta
            </h2>
            <div className="space-y-4">
              <SummaryRow label="Nombre" value={`${nombres} ${apellidos}`.trim() || '—'} />
              <SummaryRow label="Correo" value={user.email} />
              <SummaryRow label="Miembro desde" value={miembroDesde} />
              <SummaryRow label="Reservas realizadas" value={String(totalReservas)} />
            </div>
          </Card>

          {/* CÍRCULO AUREUM (lealtad simulada) */}
          <Card className="relative overflow-hidden">
            <div className="absolute left-0 top-0 h-1 w-full bg-brand-gold" />
            <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="font-serif text-h2 text-brand-dark">Círculo Aureum</h2>
              <span className="flex items-center gap-2 text-ui font-bold uppercase tracking-[0.2em] text-brand-goldDark">
                <Crown className="h-4 w-4" strokeWidth={1.5} /> {nivel.nombre}
              </span>
            </div>

            <div className="mb-2 font-sans text-4xl font-light tracking-tight text-brand-dark">
              {millas.toLocaleString()} <span className="text-sm text-brand-dark/60">millas</span>
            </div>

            <div className="mb-2 h-1.5 w-full bg-brand-border">
              <div className="h-full bg-brand-gold transition-all duration-700" style={{ width: `${progresoNivel}%` }} />
            </div>
            <p className="text-small text-brand-dark/60">
              {siguienteNivel
                ? `A ${(siguienteNivel.desde - millas).toLocaleString()} millas del nivel ${siguienteNivel.nombre}.`
                : 'Ha alcanzado el nivel más alto de nuestra constelación.'}
            </p>
            <p className="mt-4 text-ui uppercase text-brand-dark/40">
              Acumula {MILLAS_POR_DOLAR} millas por cada dólar en reservas pagadas
            </p>
          </Card>

          {/* VIAJEROS FRECUENTES */}
          <Card>
            <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="font-serif text-h2 text-brand-dark">Viajeros Frecuentes</h2>
              <Users className="h-5 w-5 text-brand-goldDark" strokeWidth={1.5} />
            </div>

            {viajeros.length === 0 ? (
              <p className="text-small text-brand-dark/60">
                Aún no hay viajeros guardados. Al completar su primera reserva, los
                pasajeros del manifiesto quedarán disponibles aquí para autollenar
                futuros viajes.
              </p>
            ) : (
              <>
                <ul className="space-y-3">
                  {viajeros.map((v) => (
                    <li key={v.id} className="flex flex-col justify-between gap-1 border-b border-brand-border pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center">
                      <span className="font-serif text-body text-brand-dark">{v.nombres} {v.apellidos}</span>
                      <span className="font-sans text-small tracking-widest text-brand-dark/65">{v.pasaporte}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-ui uppercase text-brand-dark/40">
                  Disponibles para autollenar el manifiesto al reservar
                </p>
              </>
            )}
          </Card>

          {/* SEGURIDAD */}
          <Card>
            <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="font-serif text-h2 text-brand-dark">Seguridad</h2>
              <KeyRound className="h-5 w-5 text-brand-goldDark" strokeWidth={1.5} />
            </div>

            <form onSubmit={handleCambiarPassword} noValidate className="space-y-5">
              <FormField
                label="Nueva Contraseña"
                name="password-nueva"
                type="password"
                required
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                helperText="Mínimo 6 caracteres."
                autoComplete="new-password"
              />
              <FormField
                label="Confirmar Contraseña"
                name="password-confirmacion"
                type="password"
                required
                value={passwordConfirmacion}
                onChange={(e) => setPasswordConfirmacion(e.target.value)}
                error={errorPassword}
                autoComplete="new-password"
              />
              <Button type="submit" variant="secondary" fullWidth isLoading={guardandoPassword} loadingText="Guardando...">
                Actualizar contraseña
              </Button>
            </form>
          </Card>

        </div>
      </div>
    </main>
  );
}
