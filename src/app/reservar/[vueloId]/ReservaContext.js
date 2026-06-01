"use client";

import { createContext, useContext, useState } from 'react';

// 1. Creamos el contexto
const ReservaContext = createContext();

// 2. Creamos el Proveedor que envolverá nuestra página
export function ReservaProvider({ children }) {
  // Aquí guardaremos TODO lo que el usuario seleccione en los distintos pasos
  const [vuelo, setVuelo] = useState(null);
  const [suite, setSuite] = useState(null);
  const [pasajeros, setPasajeros] = useState([]);
  const [extras, setExtras] = useState([]);

  // Funciones de ayuda para calcular los totales dinámicamente
  const subtotal = () => {
    let total = 0;
    if (vuelo) total += Number(vuelo.tarifa_base);
    if (suite) total += Number(suite.precio_extra);
    
    // Sumar extras (considerando si el cobro es por reserva o por pasajero)
    extras.forEach(extra => {
      if (extra.tipo_cobro === 'Por Pasajero') {
        total += Number(extra.precio) * (pasajeros.length || 1); // Al menos 1 si no han llenado pasajeros aún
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
      subtotal 
    }}>
      {children}
    </ReservaContext.Provider>
  );
}

// 3. Hook personalizado para usar este contexto fácilmente
export const useReserva = () => useContext(ReservaContext);