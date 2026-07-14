"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import FormField from '@/components/ui/FormField';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';

/**
 * Destino del enlace de recuperación que envía Supabase. El cliente de
 * supabase-js procesa el token del enlace automáticamente al cargar la
 * página y crea una sesión temporal; con ella podemos actualizar la
 * contraseña del usuario.
 */
export default function RestablecerContrasena() {
  const router = useRouter();

  // null = verificando enlace · true = sesión lista · false = enlace inválido
  const [sesionLista, setSesionLista] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const { data: suscripcion } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setSesionLista(true);
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setSesionLista(true);
    });

    // Si tras unos segundos no hay sesión, el enlace expiró o es inválido.
    const timeout = setTimeout(() => {
      setSesionLista((v) => (v === null ? false : v));
    }, 4000);

    return () => {
      suscripcion.subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setError(null);
    setGuardando(true);
    try {
      const { error: errUpdate } = await supabase.auth.updateUser({ password });
      if (errUpdate) throw errUpdate;
      toast.success('Contraseña actualizada', { description: 'Ya puedes usar tu nueva contraseña.' });
      router.push('/');
    } catch {
      setError('No se pudo actualizar la contraseña. Solicita un nuevo enlace.');
      setGuardando(false);
    }
  };

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-brand-bg px-md py-16">
      <div className="w-full max-w-md">
        <Card padding="none" className="p-8 md:p-12">
          <div className="mb-2 text-ui font-bold uppercase text-brand-goldDark">Acceso Privado</div>
          <h1 className="mb-2 font-serif text-h1 font-light leading-none text-brand-dark">
            Nueva contraseña
          </h1>

          {sesionLista === null && (
            <p className="mt-6 text-body text-brand-dark/60 animate-pulse">Verificando su enlace seguro...</p>
          )}

          {sesionLista === false && (
            <>
              <p className="mt-6 mb-8 text-body text-brand-dark/60">
                El enlace no es válido o ya expiró. Solicite uno nuevo desde la pantalla de inicio de sesión.
              </p>
              <Button href="/login" variant="secondary" fullWidth>
                Volver al inicio de sesión
              </Button>
            </>
          )}

          {sesionLista === true && (
            <>
              <p className="mb-8 mt-2 text-body text-brand-dark/70">
                Defina la nueva contraseña de su cuenta.
              </p>
              <form onSubmit={handleGuardar} noValidate className="space-y-5">
                <FormField
                  label="Nueva Contraseña"
                  name="password-nueva"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  helperText="Mínimo 6 caracteres."
                  autoComplete="new-password"
                />
                <FormField
                  label="Confirmar Contraseña"
                  name="password-confirmacion"
                  type="password"
                  required
                  value={confirmacion}
                  onChange={(e) => setConfirmacion(e.target.value)}
                  error={error}
                  autoComplete="new-password"
                />
                <Button type="submit" variant="primary" size="lg" fullWidth isLoading={guardando} loadingText="Guardando...">
                  Guardar contraseña
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </main>
  );
}
