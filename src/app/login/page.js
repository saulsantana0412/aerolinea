"use client";

import { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '@/lib/supabase';
import { useRouter, useSearchParams } from 'next/navigation';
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Destino al que volver tras autenticarse (p. ej. una reserva a medias).
  // Solo se aceptan rutas internas para evitar redirecciones abiertas.
  const nextParam = searchParams.get('next');
  const nextSeguro = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : null;

  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Modo "recuperar contraseña": reemplaza el formulario por uno de un solo
  // campo que envía el enlace de restablecimiento de Supabase.
  const [modoRecuperar, setModoRecuperar] = useState(false);
  const [emailRecuperar, setEmailRecuperar] = useState('');
  const [errorRecuperar, setErrorRecuperar] = useState(null);
  const [enviandoRecuperacion, setEnviandoRecuperacion] = useState(false);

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
    setModoRecuperar(false);
    setAuthError(null);
    reset();
  };

  const handleRecuperar = async (e) => {
    e.preventDefault();
    const email = emailRecuperar.trim();
    if (!EMAIL_RE.test(email)) {
      setErrorRecuperar('Ingresa un correo válido.');
      return;
    }
    setErrorRecuperar(null);
    setEnviandoRecuperacion(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/restablecer`,
      });
      if (error) throw error;
      toast.success('Enlace enviado', { description: 'Revisa tu correo para restablecer la contraseña.' });
      setModoRecuperar(false);
      setEmailRecuperar('');
    } catch (err) {
      setErrorRecuperar(traducirErrorAuth(err.message));
    } finally {
      setEnviandoRecuperacion(false);
    }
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
        router.push(nextSeguro || '/');
      }
    } catch (err) {
      setAuthError(traducirErrorAuth(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    /* El layout global envuelve las páginas en un contenedor max-w-6xl
       centrado; el login es una pantalla partida de borde a borde, así que
       se "escapa" de ese contenedor ocupando el ancho del viewport. */
    <main className="relative left-1/2 w-screen -translate-x-1/2 -mt-[10vh] flex min-h-screen flex-col bg-brand-bg md:flex-row">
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

      {/* LADO IZQUIERDO: IMAGEN EDITORIAL
          La imagen vive en un marco interior con su propio overflow-hidden:
          el margen de respiro se mantiene intacto aunque el zoom Ken Burns
          escale la imagen. */}
      <div className="hidden bg-brand-dark md:flex md:w-1/2 p-8 lg:p-12">
        <div className="relative flex-1 overflow-hidden">
          <div
            className="login-kenburns absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/login.png')" }}
          />
          {/* Degradado oscuro reforzado: garantiza contraste para el texto claro
              sin importar el brillo de la imagen de fondo */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />

          <div className="absolute inset-x-8 bottom-10 z-10 lg:inset-x-12 lg:bottom-12">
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
              {modoRecuperar ? 'Recuperar acceso' : isRegistering ? 'Únete a la élite' : 'Bienvenido'}
            </h1>
            <p className="min-h-[24px] text-body text-brand-dark/70">
              {modoRecuperar
                ? 'Te enviaremos un enlace para restablecer tu contraseña.'
                : isRegistering
                ? 'Crea tu perfil para acceder a nuestra colección de suites.'
                : 'Ingresa tus credenciales para continuar.'}
            </p>
          </header>

          {nextSeguro && !isRegistering && !modoRecuperar && (
            <div className="mb-6 border border-brand-gold/30 bg-brand-goldLight/30 p-md">
              <p className="text-small text-brand-goldDark">
                Inicia sesión para continuar donde lo dejaste.
              </p>
            </div>
          )}

          {modoRecuperar ? (
            <form onSubmit={handleRecuperar} noValidate className="space-y-5">
              <FormField
                label="Correo Electrónico"
                name="email-recuperacion"
                type="email"
                required
                value={emailRecuperar}
                onChange={(e) => setEmailRecuperar(e.target.value)}
                error={errorRecuperar}
                autoComplete="email"
              />
              <Button type="submit" variant="primary" size="lg" fullWidth isLoading={enviandoRecuperacion} loadingText="Enviando enlace...">
                Enviar enlace de recuperación
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
              <div className="text-center">
                <Button type="button" variant="ghost" onClick={() => { setModoRecuperar(false); setErrorRecuperar(null); }}>
                  Volver a iniciar sesión
                </Button>
              </div>
            </form>
          ) : (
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
                    <button
                      type="button"
                      onClick={(e) => { e.preventDefault(); setModoRecuperar(true); setErrorRecuperar(null); }}
                      className="cursor-pointer text-small font-normal lowercase tracking-normal text-brand-dark/65 transition-colors hover:text-brand-gold"
                    >
                      ¿Olvidó su contraseña?
                    </button>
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
          )}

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

// useSearchParams exige un límite de Suspense al prerenderizar la página.
export default function Login() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-brand-bg text-brand-dark/60">Cargando...</div>}>
      <LoginContent />
    </Suspense>
  );
}