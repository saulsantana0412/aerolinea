"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import CloseIcon from '@/components/icons/CloseIcon';
import ArrowRightIcon from '@/components/icons/ArrowRightIcon';
import { loginSchema, registroSchema } from '@/lib/validation/auth-schema';

// Supabase Auth devuelve sus mensajes de error en inglés; los traducimos
// para que la interfaz se mantenga siempre en español.
const MENSAJES_AUTH = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/user already registered/i, 'Ya existe una cuenta con ese correo.'],
  [/email not confirmed/i, 'Confirma tu correo antes de iniciar sesión.'],
  [/password should be at least/i, 'La contraseña debe tener al menos 6 caracteres.'],
  [/unable to validate email address/i, 'Ingresa un correo válido.'],
  [/rate limit/i, 'Demasiados intentos. Espera un momento y vuelve a intentar.'],
  [/network/i, 'Error de conexión. Verifica tu internet e intenta de nuevo.'],
];

function traducirErrorAuth(mensaje) {
  const match = MENSAJES_AUTH.find(([patron]) => patron.test(mensaje || ''));
  return match ? match[1] : 'No se pudo completar la solicitud. Intenta de nuevo.';
}

export default function Login() {
  const router = useRouter();

  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isRegistering ? registroSchema : loginSchema),
    mode: 'onBlur',
    defaultValues: { email: '', password: '', nombres: '', apellidos: '' },
  });

  const toggleMode = () => {
    setIsRegistering((v) => !v);
    setAuthError(null);
    reset();
  };

  const onSubmit = async (data) => {
    setAuthError(null);
    setLoading(true);
    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: { data: { nombres: data.nombres, apellidos: data.apellidos } },
        });
        if (error) throw error;
        toast.success('Registro exitoso', { description: 'Revisa tu correo o inicia sesión directamente.' });
        toggleMode();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password });
        if (error) throw error;
        router.push('/');
      }
    } catch (err) {
      setAuthError(traducirErrorAuth(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="-mt-[10vh] flex min-h-screen flex-col bg-brand-bg md:flex-row">
      <style>{`
        @keyframes login-kenburns {
          from { transform: scale(1); }
          to { transform: scale(1.06); }
        }
        .login-kenburns {
          animation: login-kenburns 20s ease-out forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .login-kenburns { animation: none; }
        }
      `}</style>

      {/* LADO IZQUIERDO: IMAGEN EDITORIAL */}
      <div className="relative hidden overflow-hidden bg-brand-dark md:flex md:w-1/2 py-8 lg:py-12">
        <div
          className="login-kenburns absolute inset-x-0 top-8 bottom-8 lg:top-12 lg:bottom-12 bg-cover bg-center"
          style={{ backgroundImage: "url('/login.png')" }}
        />
        {/* Degradado oscuro reforzado: garantiza contraste para el texto claro
            sin importar el brillo de la imagen de fondo */}
        <div className="absolute inset-x-0 top-8 bottom-8 lg:top-12 lg:bottom-12 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />

        <div className="absolute inset-x-12 bottom-20 z-10 lg:inset-x-16 lg:bottom-24">
          <div className="mb-4 text-ui font-bold text-brand-goldDark">
            Acceso Privado
          </div>
          <h2 className="mb-4 font-serif text-h1 font-light leading-tight text-white lg:text-[42px]">
            Su santuario <em className="italic text-brand-gold">le espera.</em>
          </h2>
          <p className="max-w-sm text-body font-light tracking-wide text-white/70">
            Gestione sus itinerarios globales, reserve servicios de guante blanco y acceda a
            privilegios reservados solo para miembros.
          </p>
        </div>
      </div>

      {/* LADO DERECHO: FORMULARIO */}
      <div className="relative flex w-full items-center justify-center p-6 sm:p-10 md:w-1/2 lg:p-12">
        <Link
          href="/"
          className="absolute right-6 top-6 flex items-center gap-1.5 text-ui font-bold text-brand-dark/65 transition-colors hover:text-brand-goldDark sm:right-10 sm:top-10"
        >
          <CloseIcon className="h-3 w-3" /> Cerrar
        </Link>

        <div className="w-full max-w-md">
          <header className="mb-6">
            <h1 className="mb-2 font-serif text-h1 font-light leading-none text-brand-dark">
              {isRegistering ? 'Únete a la élite' : 'Bienvenido'}
            </h1>
            <p className="min-h-[24px] text-body text-brand-dark/70">
              {isRegistering
                ? 'Crea tu perfil para acceder a nuestra colección de suites.'
                : 'Ingresa tus credenciales para continuar.'}
            </p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {authError && (
              <div className="rounded-md border border-brand-error/30 bg-brand-error/10 p-md">
                <p className="text-small font-medium text-brand-error">{authError}</p>
              </div>
            )}

            {/* Campos de registro: transición de altura vía max-height,
                así el contenedor nunca "salta" al alternar el modo.
                (grid-template-rows 0fr/1fr no sirve aquí: Chrome colapsa el
                track a 0px cuando el item tiene overflow-hidden en la cadena) */}
            <div
              className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                isRegistering ? 'max-h-[160px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                <FormField
                  label="Nombres"
                  required={isRegistering}
                  error={errors.nombres?.message}
                  autoComplete="given-name"
                  {...register('nombres')}
                />
                <FormField
                  label="Apellidos"
                  required={isRegistering}
                  error={errors.apellidos?.message}
                  autoComplete="family-name"
                  {...register('apellidos')}
                />
              </div>
            </div>

            <FormField
              label="Correo Electrónico"
              type="email"
              required
              error={errors.email?.message}
              autoComplete="email"
              {...register('email')}
            />

            <FormField
              label={
                <span className="flex w-full items-baseline justify-between">
                  Contraseña
                  {!isRegistering && (
                    <span className="cursor-pointer text-small font-normal lowercase tracking-normal text-brand-dark/65 transition-colors hover:text-brand-gold">
                      ¿Olvidó su contraseña?
                    </span>
                  )}
                </span>
              }
              type="password"
              required
              error={errors.password?.message}
              helperText={isRegistering ? 'Mínimo 6 caracteres.' : undefined}
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              {...register('password')}
            />

            <div className="pt-1">
              <Button type="submit" variant="primary" size="lg" fullWidth isLoading={loading} loadingText="Procesando...">
                {isRegistering ? 'Crear Perfil Premium' : 'Ingresar a mi cuenta'}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-brand-border pt-6 text-center">
            <p className="mb-2 text-small text-brand-dark/70">
              {isRegistering ? '¿Ya forma parte de nuestra comunidad?' : '¿Aún no tiene un perfil?'}
            </p>
            <Button type="button" variant="ghost" onClick={toggleMode}>
              {isRegistering ? 'Iniciar sesión' : 'Solicitar acceso'}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}