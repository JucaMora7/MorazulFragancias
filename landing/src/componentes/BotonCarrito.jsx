import { useState } from 'react';
import { useCarrito } from '../util/CarritoContext.jsx';

export default function BotonCarrito({ fragancia, bloque = false }) {
  const carrito = useCarrito();
  const [agregadas, setAgregadas] = useState(0);
  const presentacion = fragancia.presentaciones[0];
  if (!carrito || !presentacion || presentacion.disponibilidad === 'Agotado' || presentacion.precio == null) return null;

  return (
    <div className={bloque ? 'boton-carrito boton-carrito--bloque' : 'boton-carrito'}>
      <button
        className="boton boton--primario"
        type="button"
        aria-label={`Agregar ${fragancia.nombre} al carrito`}
        onClick={() => {
          carrito.agregar(fragancia.codigo);
          setAgregadas((cantidad) => cantidad + 1);
        }}
      >
        Agregar al carrito
      </button>
      <span className="solo-lectores" role="status">
        {agregadas > 0 && `${agregadas} de ${fragancia.nombre} agregadas al carrito.`}
      </span>
    </div>
  );
}
