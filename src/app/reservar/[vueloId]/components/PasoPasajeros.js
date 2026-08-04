"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { obtenerViajerosFrecuentes } from '@/lib/viajeros';
import { useReserva } from '../ReservaContext';
import FormField from '@/components/ui/FormField';
import { pasajerosFormSchema, plantillaPasajeros } from '@/lib/validation/pasajero-schema';
import { formatPassport, formatPhone } from '@/lib/masks';
import { UserPlus } from 'lucide-react';

/**
 * Expone `submit()` por ref para que el wizard padre dispare la validación
 * de Zod y avance de paso solo cuando el manifiesto completo es válido.
 * `onValidityChange` mantiene al padre informado en tiempo real para poder
 * deshabilitar su botón "Continuar" mientras el formulario no sea válido.
 */
const PasoPasajeros = forwardRef(function PasoPasajeros({ onValidityChange }, ref) {
  const { suite, pasajeros, setPasajeros, numViajeros, setNumViajeros } = useReserva();
  const { user } = useAuth();
  const [paises, setPaises] = useState([]);
  const [viajerosFrecuentes, setViajerosFrecuentes] = useState([]);

  // Se puede viajar con menos personas que la capacidad de la suite (la BD
  // solo impide excederla). Por defecto se asume la capacidad completa.
  const totalViajeros = Math.min(numViajeros || suite.capacidad, suite.capacidad);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pasajerosFormSchema),
    mode: 'onBlur',
    defaultValues: { pasajeros: plantillaPasajeros(totalViajeros, pasajeros) },
  });

  const { fields, replace } = useFieldArray({ control, name: 'pasajeros' });

  // Chequeo ligero de "campos requeridos llenos" para habilitar el botón
  // "Continuar" del wizard. No sustituye la validación completa de Zod (eso
  // pasa en el submit), pero evita el problema de `formState.isValid`: con
  // `mode: 'onBlur'` este arranca en `true` hasta el primer blur, dejando el
  // botón habilitado aunque el formulario esté vacío.
  const valoresActuales = useWatch({ control });
  const camposRequeridosCompletos = useMemo(() => {
    const lista = valoresActuales?.pasajeros || [];
    if (lista.length !== totalViajeros) return false;
    return lista.every((p, i) => {
      const base = Boolean(p?.nombres?.trim() && p?.apellidos?.trim() && p?.pasaporte?.trim() && p?.fecha_nacimiento && p?.nacionalidad_id);
      if (i !== 0) return base;
      return base && Boolean(p?.email_contacto?.trim() && p?.telefono_contacto?.trim());
    });
  }, [valoresActuales, totalViajeros]);

  useEffect(() => {
    onValidityChange?.(camposRequeridosCompletos);
  }, [camposRequeridosCompletos, onValidityChange]);

  useImperativeHandle(ref, () => ({
    // Devuelve una promesa que resuelve `true` solo si el manifiesto pasa la
    // validación completa de Zod; así el wizard padre puede esperar el
    // resultado antes de avanzar de paso, en vez de avanzar a ciegas.
    submit: () =>
      new Promise((resolve) => {
        handleSubmit(
          (data) => {
            onValid(data);
            resolve(true);
          },
          () => resolve(false)
        )();
      }),
  }));

  useEffect(() => {
    const fetchPaises = async () => {
      const { data } = await supabase.from('paises').select('*').order('nombre');
      if (data) setPaises(data);
    };
    fetchPaises();
  }, []);

  // Viajeros de reservas anteriores del usuario, para autollenar el manifiesto.
  useEffect(() => {
    if (!user?.id) return;
    obtenerViajerosFrecuentes(user.id).then(setViajerosFrecuentes);
  }, [user?.id]);

  // Rellena el primer espacio del manifiesto que aún no tenga pasaporte.
  const aplicarViajero = (viajero) => {
    const actuales = getValues('pasajeros');
    const indice = actuales.findIndex((p) => !p.pasaporte?.trim());
    if (indice === -1) {
      toast.info('Manifiesto completo', { description: 'Borre el pasaporte de un viajero para reemplazarlo.' });
      return;
    }

    const opciones = { shouldValidate: true, shouldDirty: true };
    setValue(`pasajeros.${indice}.nombres`, viajero.nombres || '', opciones);
    setValue(`pasajeros.${indice}.apellidos`, viajero.apellidos || '', opciones);
    setValue(`pasajeros.${indice}.pasaporte`, viajero.pasaporte || '', opciones);
    setValue(`pasajeros.${indice}.fecha_nacimiento`, viajero.fecha_nacimiento || '', opciones);
    setValue(`pasajeros.${indice}.nacionalidad_id`, viajero.nacionalidad_id ? String(viajero.nacionalidad_id) : '', opciones);
    if (indice === 0) {
      setValue('pasajeros.0.email_contacto', viajero.email_contacto || '', opciones);
      setValue('pasajeros.0.telefono_contacto', viajero.telefono_contacto || '', opciones);
    }
    toast.success(`Viajero 0${indice + 1} completado`, { description: `${viajero.nombres} ${viajero.apellidos}` });
  };

  // Realinea las filas cuando cambia el número de viajeros elegido o la
  // capacidad de la suite (p. ej. el usuario retrocede y elige otra).
  useEffect(() => {
    if (fields.length !== totalViajeros) {
      replace(plantillaPasajeros(totalViajeros, getValues('pasajeros')));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalViajeros]);

  const errorFor = (index, field) => errors?.pasajeros?.[index]?.[field]?.message;

  const onValid = (data) => {
    setPasajeros(data.pasajeros);
  };

  const opcionesPaises = paises.map((p) => ({ value: String(p.id), label: p.nombre }));

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="border border-brand-border bg-white p-8 md:p-xl">
      <div className="mb-10">
        <h2 className="font-serif text-h2 text-brand-dark">Manifiesto Oficial</h2>
        <p className="mt-2 text-small text-brand-dark/60">Detalles de identidad para la Suite {suite.codigo}.</p>
      </div>

      {/* Número de viajeros: la suite admite hasta su capacidad, pero se
          puede viajar con menos (la tarifa se cobra por pasajero). */}
      {suite.capacidad > 1 && (
        <div className="mb-10 flex flex-col gap-3 border border-brand-border bg-brand-bg p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-ui font-bold uppercase text-brand-goldDark">Número de viajeros</div>
            <p className="mt-1 text-small text-brand-dark/60">
              Esta suite admite hasta {suite.capacidad} pasajeros.
            </p>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: suite.capacidad }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNumViajeros(n)}
                aria-pressed={n === totalViajeros}
                className={`h-11 w-11 border text-body transition-colors ${
                  n === totalViajeros
                    ? 'border-brand-dark bg-brand-dark text-white'
                    : 'border-brand-border bg-white text-brand-dark hover:border-brand-gold hover:text-brand-gold'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {viajerosFrecuentes.length > 0 && (
        <div className="mb-10 border border-brand-border bg-brand-bg p-6">
          <div className="mb-2 flex items-center gap-2 text-ui font-bold uppercase text-brand-goldDark">
            <UserPlus className="h-4 w-4" strokeWidth={1.5} /> Viajeros frecuentes
          </div>
          <p className="mb-4 text-small text-brand-dark/60">
            Toque un viajero para completar el siguiente espacio libre del manifiesto.
          </p>
          <div className="flex flex-wrap gap-3">
            {viajerosFrecuentes.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => aplicarViajero(v)}
                className="border border-brand-border bg-white px-4 py-2 text-small text-brand-dark transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                {v.nombres} {v.apellidos}
                <span className="ml-2 text-ui tracking-widest text-brand-dark/50">{v.pasaporte}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-12">
        {fields.map((field, index) => {
          const esTitular = index === 0;
          return (
            <div key={field.id} className="border-t border-brand-border pt-8 first:border-0 first:pt-0">
              <h3 className="mb-6 text-ui font-bold uppercase text-brand-goldDark">
                Viajero 0{index + 1} {esTitular && '— Titular de Reserva'}
              </h3>

              <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2">
                <FormField
                  label="Nombres según Pasaporte"
                  required
                  error={errorFor(index, 'nombres')}
                  autoComplete="given-name"
                  {...register(`pasajeros.${index}.nombres`)}
                />
                <FormField
                  label="Apellidos"
                  required
                  error={errorFor(index, 'apellidos')}
                  autoComplete="family-name"
                  {...register(`pasajeros.${index}.apellidos`)}
                />
                <FormField
                  label="No. de Pasaporte"
                  required
                  error={errorFor(index, 'pasaporte')}
                  {...register(`pasajeros.${index}.pasaporte`, {
                    onChange: (e) => {
                      e.target.value = formatPassport(e.target.value);
                    },
                  })}
                />
                <FormField
                  label="Fecha de Nacimiento"
                  type="date"
                  required
                  error={errorFor(index, 'fecha_nacimiento')}
                  {...register(`pasajeros.${index}.fecha_nacimiento`)}
                />
                <div className="md:col-span-2">
                  <FormField
                    label="Nacionalidad"
                    required
                    error={errorFor(index, 'nacionalidad_id')}
                    options={opcionesPaises}
                    placeholder="Seleccione país emisor..."
                    {...register(`pasajeros.${index}.nacionalidad_id`)}
                  />
                </div>

                {esTitular && (
                  <>
                    <FormField
                      label="Correo Electrónico (Contacto)"
                      type="email"
                      required
                      error={errorFor(index, 'email_contacto')}
                      autoComplete="email"
                      {...register(`pasajeros.${index}.email_contacto`)}
                    />
                    <FormField
                      label="Teléfono (WhatsApp)"
                      type="tel"
                      required
                      error={errorFor(index, 'telefono_contacto')}
                      helperText="Incluye código de país si no es de RD, ej. +1 809 555 5555."
                      autoComplete="tel"
                      {...register(`pasajeros.${index}.telefono_contacto`, {
                        onChange: (e) => {
                          e.target.value = formatPhone(e.target.value);
                        },
                      })}
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </form>
  );
});

export default PasoPasajeros;
