import { createContext, useContext, useEffect, useState } from 'react';

const CLAVE = 'morazul.carrito.v1';
const CarritoContext = createContext(null);

function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    return Object.fromEntries(Object.entries(guardado).filter(([codigo, cantidad]) =>
      /^[A-Z]{3}-\d{3}$/.test(codigo) && Number.isSafeInteger(cantidad) && cantidad > 0
    ));
  } catch {
    return {};
  }
}

export function CarritoProvider({ children }) {
  const [cantidades, setCantidades] = useState(leerCarrito);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(cantidades));
    } catch {
      // El carrito sigue disponible durante la visita si el navegador bloquea el almacenamiento.
    }
  }, [cantidades]);

  function agregar(codigo) {
    setCantidades((actuales) => {
      const cantidad = (actuales[codigo] ?? 0) + 1;
      return Number.isSafeInteger(cantidad) ? { ...actuales, [codigo]: cantidad } : actuales;
    });
  }

  function cambiarCantidad(codigo, cantidad) {
    if (!Number.isSafeInteger(cantidad) || cantidad < 0) return;
    setCantidades((actuales) => {
      if (cantidad > 0) return { ...actuales, [codigo]: cantidad };
      const siguientes = { ...actuales };
      delete siguientes[codigo];
      return siguientes;
    });
  }

  const unidades = Object.values(cantidades).reduce((total, cantidad) => total + cantidad, 0);
  return (
    <CarritoContext.Provider value={{ cantidades, unidades, agregar, cambiarCantidad }}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  return useContext(CarritoContext);
}
