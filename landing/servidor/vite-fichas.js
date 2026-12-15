import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { crearManejadorFichas } from './fichas.js';
import { crearImagenFicha } from './imagen-ficha.js';

export default function fichasEnVite(env) {
  function instalar(servidor, plantilla) {
    const opciones = { env, protocolo: servidor.config.server.https ? 'https' : 'http' };
    const servirFicha = crearManejadorFichas({ ...opciones, plantilla });
    const servirImagen = crearManejadorFichas({ ...opciones, imagen: crearImagenFicha(servidor.config.root, env) });
    servidor.middlewares.use((req, res, next) => {
      const ruta = req.url.split('?')[0];
      const coincidencia = /^\/producto\/([^/]+)(\/imagen\.jpg)?\/?$/.exec(ruta);
      if (!coincidencia) return next();
      const [, codigo, imagen] = coincidencia;
      const servir = imagen ? servirImagen : servirFicha;
      servir(req, res, codigo).catch(next);
    });
  }

  return {
    name: 'morazul-fichas',
    configureServer(servidor) {
      instalar(servidor, async (url) => {
        const html = await readFile(resolve(servidor.config.root, 'index.html'), 'utf8');
        return servidor.transformIndexHtml(url, html);
      });
    },
    configurePreviewServer(servidor) {
      instalar(servidor, () => readFile(resolve(servidor.config.root, servidor.config.build.outDir, 'index.html'), 'utf8'));
    },
  };
}
