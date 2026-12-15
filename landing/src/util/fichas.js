export const imagenDeFicha = (codigo) => `${rutaFicha(codigo)}/imagen.jpg`;

function rutaFicha(codigo) {
  return `/producto/${encodeURIComponent(codigo.toUpperCase())}`;
}

export function urlFicha(codigo, origen) {
  return new URL(rutaFicha(codigo), origen).href;
}

export function fuentesFoto(src, fotoDelCatalogo) {
  // Una foto propia del panel prevalece sobre la incluida en la landing.
  return /\/genericas\//i.test(src ?? '') ? [fotoDelCatalogo, src] : [src, fotoDelCatalogo];
}
