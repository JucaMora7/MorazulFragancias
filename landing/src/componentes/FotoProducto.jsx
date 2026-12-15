import { useState } from 'react';
import frascoGenerico from '../assets/frasco-generico.svg';
import { fuentesFoto } from '../util/fichas.js';

const fotosDelCatalogo = import.meta.glob('../assets/fragancias/*.webp', { eager: true, query: '?url', import: 'default' });

export default function FotoProducto({ src, codigo, alt = '', className = '' }) {
  const [fallidas, setFallidas] = useState([]);
  const fotoDelCatalogo = fotosDelCatalogo['../assets/fragancias/' + codigo?.toUpperCase() + '.webp'];
  const foto = fuentesFoto(src, fotoDelCatalogo).find((url) => url && !fallidas.includes(url));
  const usarRespaldo = !foto;
  return (
    <img
      className={`foto ${className}`.trim()}
      src={foto || frascoGenerico}
      alt={usarRespaldo ? '' : alt}
      loading="lazy"
      decoding="async"
      width="240"
      height="240"
      onError={foto ? () => setFallidas((anteriores) => [...anteriores, foto]) : undefined}
      data-respaldo={usarRespaldo ? 'si' : undefined}
    />
  );
}
