import { useState } from 'react';
import { urlFicha } from '../util/fichas.js';

export default function BotonCompartir({ codigo, nombre }) {
  const [estado, setEstado] = useState('');
  const url = urlFicha(codigo, import.meta.env.VITE_LANDING_URL || window.location.origin);

  async function compartir() {
    setEstado('');
    const datos = { title: `${nombre} · Morazul Fragancias`, url };
    if (navigator.share && (!navigator.canShare || navigator.canShare(datos))) {
      try {
        await navigator.share(datos);
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setEstado('copiado');
        return;
      } catch {
        // Algunos navegadores restringen el portapapeles aunque expongan la API.
      }
    }
    setEstado('manual');
  }

  return (
    <div className="compartir-fragancia">
      <button type="button" className="boton boton--secundario boton--pequeno" onClick={compartir}>
        Compartir fragancia
      </button>
      <p className="pequeno tenue" role="status">{estado === 'copiado' && 'Enlace copiado.'}</p>
      {estado === 'manual' && (
        <label className="pequeno tenue">
          Copia este enlace
          <input value={url} readOnly onFocus={(evento) => evento.target.select()} />
        </label>
      )}
    </div>
  );
}
