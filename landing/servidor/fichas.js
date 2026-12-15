import { imagenDeFicha, urlFicha } from '../src/util/fichas.js';

const FORMATO_CODIGO = /^[A-Z]{3}-\d{3}$/i;
const MARCA = 'Morazul Fragancias';
const SIN_FICHA = 'No encontramos esa fragancia. Puede que ya no esté disponible.';
const SIN_API = 'No pudimos cargar la fragancia en este momento. Intenta de nuevo en unos minutos.';

export function codigoDeFicha(segmento) {
  if (typeof segmento !== 'string') return null;
  try {
    const codigo = decodeURIComponent(segmento);
    return FORMATO_CODIGO.test(codigo) ? codigo.toUpperCase() : null;
  } catch {
    return null;
  }
}

function escaparHtml(valor) {
  const entidades = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return valor.replace(/[&<>"']/g, (caracter) => entidades[caracter]);
}

function unaLinea(valor) {
  return (valor ?? '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
}

function descripcionFicha(fragancia) {
  const ml = fragancia.presentaciones[0]?.presentacion_ml;
  const inicio = `${unaLinea(fragancia.nombre)}${ml ? ` de ${ml} ml` : ''}.`;
  const perfil = [
    ['Familia olfativa', unaLinea(fragancia.familia_olfativa)],
    ['Notas', unaLinea(fragancia.notas_olfativas)],
    ['Ocasiones', unaLinea(fragancia.ocasiones)],
  ].filter(([, valor]) => valor);
  const aviso = perfil.length && fragancia.perfil_olfativo_orientativo ? ' Descripción orientativa del aroma.' : '';
  const frases = perfil.length
    ? perfil.map(([etiqueta, valor]) => `${etiqueta}: ${valor}.`)
    : [fragancia.categoria, fragancia.inspirada_en && `Inspirada en ${fragancia.inspirada_en}`]
      .map(unaLinea).filter(Boolean).map((valor) => `${valor}.`);
  let descripcion = inicio;
  for (const frase of frases) {
    if (descripcion.length + frase.length + aviso.length + 1 <= 165) descripcion += ` ${frase}`;
  }
  if (descripcion === inicio && frases.length) {
    const espacio = 165 - inicio.length - aviso.length - 2;
    if (espacio >= 30) descripcion += ` ${frases[0].slice(0, espacio).replace(/\s+\S*$/, '')}…`;
  }
  return `${descripcion}${aviso}`;
}

function htmlDeFicha(plantilla, titulo, descripcion, social) {
  const meta = (atributo, clave, valor) => `<meta ${atributo}="${clave}" content="${escaparHtml(valor)}" />`;
  const etiquetas = [
    `<title>${escaparHtml(titulo)} · ${MARCA}</title>`,
    meta('name', 'description', descripcion),
  ];
  if (social) {
    etiquetas.push(
      `<link rel="canonical" href="${escaparHtml(social.canonica)}" />`,
      meta('property', 'og:title', `${titulo} · ${MARCA}`),
      meta('property', 'og:description', descripcion),
      meta('property', 'og:image', social.imagen),
      meta('property', 'og:image:type', 'image/jpeg'),
      meta('property', 'og:url', social.canonica),
    );
  }
  return plantilla
    .replace(/<title>[^<]*<\/title>|<meta (?:name="description"|property="og:(?:title|description)") [^>]*>\s*/g, '')
    .replace('</head>', () => `${etiquetas.join('\n    ')}\n  </head>`);
}

async function buscarFragancia(codigo, api) {
  if (!codigo) return null;
  const url = new URL(`${api?.replace(/\/+$/, '')}/api/publico/catalogo/${codigo}`);
  const respuesta = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
  if (respuesta.status === 404) return null;
  if (!respuesta.ok) throw new Error(`La API pública respondió ${respuesta.status}`);
  const { fragancia } = await respuesta.json();
  if (fragancia?.codigo !== codigo || !fragancia.nombre || !fragancia.presentaciones?.length) {
    throw new Error('La API pública devolvió una ficha inválida');
  }
  return fragancia;
}

export function crearManejadorFichas({ env, plantilla, imagen, protocolo = 'https' }) {
  return async (req, res, segmento) => {
    function enviar(estado, tipo, contenido) {
      res.statusCode = estado;
      res.setHeader('Content-Type', tipo);
      res.setHeader('Content-Length', Buffer.byteLength(contenido));
      res.setHeader('Cache-Control', 'no-store');
      res.end(req.method === 'HEAD' ? undefined : contenido);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return enviar(405, 'text/plain; charset=utf-8', 'Método no permitido');
    }

    const codigo = codigoDeFicha(segmento);
    let fragancia;
    let estado = 200;
    try {
      fragancia = await buscarFragancia(codigo, env.VITE_API_URL);
      if (!fragancia) estado = 404;
      if (imagen && fragancia) return enviar(200, 'image/jpeg', await imagen(fragancia));
    } catch (error) {
      console.error('No se pudo servir la ficha', codigo, error.message);
      estado = 503;
    }

    const titulo = estado === 404 ? 'Producto no encontrado' : 'Fragancia no disponible temporalmente';
    const descripcion = estado === 404 ? SIN_FICHA : SIN_API;
    if (imagen) return enviar(estado, 'text/plain; charset=utf-8', descripcion);

    const html = await plantilla(req.url);
    if (estado !== 200) {
      const aviso = `<div class="pagina"><div class="estado"><h1 class="titulo-l">${titulo}</h1><p>${descripcion}</p><a class="boton boton--primario" href="/catalogo">Ver el catálogo</a></div></div>`;
      return enviar(estado, 'text/html; charset=utf-8', htmlDeFicha(html, titulo, descripcion)
        .replace('<div id="raiz"></div>', `<div id="raiz">${aviso}</div>`));
    }

    const origen = `${protocolo}://${req.headers.host}`;
    const social = {
      canonica: urlFicha(fragancia.codigo, env.VITE_LANDING_URL || origen),
      imagen: new URL(imagenDeFicha(fragancia.codigo), origen).href,
    };
    return enviar(200, 'text/html; charset=utf-8', htmlDeFicha(html, fragancia.nombre, descripcionFicha(fragancia), social));
  };
}
