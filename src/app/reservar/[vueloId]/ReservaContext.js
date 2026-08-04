"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

// 1. Creamos el contexto
const ReservaContext = createContext();

// Lee el estado guardado de una reserva en curso. sessionStorage solo existe
// en el navegador; en el render de servidor devolvemos el estado vacío.
function leerEstadoGuardado(storageKey) {
  if (typeof window === 'undefined') return {};
  try {
    const guardado = sessionStorage.getItem(storageKey);
    return guardado ? JSON.parse(guardado) : {};
  } catch {
    return {}; // almacenamiento corrupto: se ignora y se empieza limpio
  }
}

// 2. Creamos el Proveedor que envolverá nuestra página
export function ReservaProvider({ children }) {
  const { vueloId } = useParams();
  const storageKey = `aureum-reserva-${vueloId}`;

  // Aquí guardaremos TODO lo que el usuario seleccione en los distintos pasos.
  // La selección se persiste en sessionStorage para que una recarga accidental
  // no borre un manifiesto ya escrito. El vuelo no se persiste: se vuelve a
  // consultar siempre para tener tarifa y estado frescos.
  const [vuelo, setVuelo] = useState(null);
  const [suite, setSuite] = useState(() => leerEstadoGuardado(storageKey).suite ?? null);
  const [pasajeros, setPasajeros] = useState(() => leerEstadoGuardado(storageKey).pasajeros ?? []);
  const [extras, setExtras] = useState(() => leerEstadoGuardado(storageKey).extras ?? []);
  // Cuántas personas viajan (1..capacidad de la suite). null = aún no elegido,
  // se asume la capacidad completa.
  const [numViajeros, setNumViajeros] = useState(() => leerEstadoGuardado(storageKey).numViajeros ?? null);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ suite, pasajeros, extras, numViajeros }));
    } catch {
      // sin espacio o modo privado estricto: la persistencia es solo una mejora
    }
  }, [storageKey, suite, pasajeros, extras, numViajeros]);

  // Se invoca al emitir la reserva (o abandonarla) para que una próxima
  // reserva del mismo vuelo empiece de cero.
  const limpiarReserva = () => {
    try {
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(`${storageKey}-paso`);
    } catch {
      // ignorar: si no se pudo leer tampoco habrá nada que limpiar
    }
  };

  // Funciones de ayuda para calcular los totales dinámicamente.
  // La tarifa base es POR PASAJERO (cada boleto la registra individualmente);
  // antes de llenar el manifiesto se usa el número de viajeros elegido y,
  // en su defecto, la capacidad completa de la suite.
  const numPasajeros = () => pasajeros.length || numViajeros || suite?.capacidad || 1;

  const subtotal = () => {
    let total = 0;
    if (vuelo) total += Number(vuelo.tarifa_base) * numPasajeros();
    if (suite) total += Number(suite.precio_extra);

    // Sumar extras (considerando si el cobro es por reserva o por pasajero)
    extras.forEach(extra => {
      if (extra.tipo_cobro === 'Por Pasajero') {
        total += Number(extra.precio) * numPasajeros();
      } else {
        total += Number(extra.precio);
      }
    });

    return total;
  };

  return (
    <ReservaContext.Provider value={{
      vuelo, setVuelo,
      suite, setSuite,
      pasajeros, setPasajeros,
      extras, setExtras,
      numPasajeros,
      subtotal,
      limpiarReserva,
      storageKey
    }}>
      {children}
    </ReservaContext.Provider>
  );
}

// 3. Hook personalizado para usar este contexto fácilmente
export const useReserva = () => useContext(ReservaContext);
