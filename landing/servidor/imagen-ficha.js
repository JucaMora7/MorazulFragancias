import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { fuentesFoto } from '../src/util/fichas.js';

const MAX_BYTES = 5 * 1024 * 1024;

async function descargarFoto(src, origenes) {
  const url = new URL(src, origenes[0]);
  const esBlobPublico = url.protocol === 'https:' && !url.port && url.hostname.endsWith('.public.blob.vercel-storage.com');
  // Solo se consultan los almacenes públicos de imágenes que usa el catálogo.
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      (!esBlobPublico && !origenes.includes(url.origin))) return null;

  const respuesta = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(3000) });
  if (!respuesta.ok || !/^image\/(jpeg|png|webp)(;|$)/i.test(respuesta.headers.get('content-type') ?? '')) {
    await respuesta.body?.cancel();
    return null;
  }
  let bytes = 0;
  const partes = [];
  for await (const parte of respuesta.body) {
    bytes += parte.length;
    if (bytes > MAX_BYTES) return null;
    partes.push(parte);
  }
  return Buffer.concat(partes, bytes);
}

function comoJpeg(original) {
  const fondo = '#F1EFFC';
  return sharp(original, { density: 144, limitInputPixels: 16_000_000 })
    .autoOrient()
    .resize(600, 600, { fit: 'contain', background: fondo })
    .flatten({ background: fondo })
    .jpeg({ quality: 82 })
    .toBuffer();
}

export function crearImagenFicha(raiz, env) {
  const assets = join(raiz, 'src', 'assets');
  const origenes = [env.VITE_API_URL, env.IMAGENES_BASE_URL].filter(Boolean).map((url) => new URL(url).origin);
  return async (fragancia) => {
    const local = join(assets, 'fragancias', `${fragancia.codigo}.webp`);
    for (const fuente of fuentesFoto(fragancia.imagen_url, local)) {
      if (!fuente) continue;
      try {
        const original = fuente === local ? await readFile(local) : await descargarFoto(fuente, origenes);
        if (original) return await comoJpeg(original);
      } catch {
        // Una imagen ausente o ilegible da paso a la siguiente fuente.
      }
    }
    return comoJpeg(await readFile(join(assets, 'frasco-generico.svg')));
  };
}
