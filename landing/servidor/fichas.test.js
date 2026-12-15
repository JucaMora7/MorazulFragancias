import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { describe, expect, it, vi } from 'vitest';
import { fragancia, instalarFetch } from '../src/test/ayudas.jsx';
import { crearManejadorFichas } from './fichas.js';
import { crearImagenFicha } from './imagen-ficha.js';

const env = { VITE_API_URL: 'https://api.example.com', VITE_LANDING_URL: 'https://morazul.example.com' };
const servir = crearManejadorFichas({ env, plantilla: () => readFile('index.html', 'utf8') });

async function solicitar(segmento) {
  const res = { setHeader: vi.fn(), end: vi.fn() };
  const req = { method: 'GET', url: `/producto/${segmento}?origen=prueba`, headers: { host: 'prueba.example.com' } };
  await servir(req, res, segmento);
  const html = new DOMParser().parseFromString(res.end.mock.calls[0][0], 'text/html');
  return { estado: res.statusCode, html };
}

const meta = (html, propiedad) => html.querySelector(`meta[property="og:${propiedad}"]`)?.content;

describe('HTML inicial de la ficha', () => {
  it('entrega metadatos propios de cada producto y escapa lo registrado en el panel', async () => {
    const primera = fragancia('CAB-002', '212 MEN NYC', 'Caballero', 'Disponible', {
      familia_olfativa: 'Amaderada', notas_olfativas: 'Bergamota y almizcle', perfil_olfativo_orientativo: true,
    });
    const segunda = fragancia('CAB-003', 'Fragancia <"A"> & B', 'Caballero');
    const fetch = instalarFetch({
      '/api/publico/catalogo/CAB-002': () => ({ fragancia: primera }),
      '/api/publico/catalogo/CAB-003': () => ({ fragancia: segunda }),
    });

    for (const f of [primera, segunda]) {
      const { estado, html } = await solicitar(f.codigo.toLowerCase());
      const url = `${env.VITE_LANDING_URL}/producto/${f.codigo}`;
      expect(estado).toBe(200);
      expect(html.title).toBe(`${f.nombre} · Morazul Fragancias`);
      expect(html.querySelector('link[rel="canonical"]').href).toBe(url);
      expect(meta(html, 'url')).toBe(url);
      expect(meta(html, 'title')).toBe(html.title);
      expect(meta(html, 'description')).toBe(html.querySelector('meta[name="description"]').content);
      expect(meta(html, 'description')).toContain(f.nombre);
      expect(meta(html, 'description').includes('Descripción orientativa del aroma.')).toBe(Boolean(f.perfil_olfativo_orientativo));
      expect(meta(html, 'image')).toBe(`https://prueba.example.com/producto/${f.codigo}/imagen.jpg`);
      expect(html.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
    }
    expect(fetch.llamadas.map(({ ruta }) => ruta)).toEqual(['/api/publico/catalogo/CAB-002', '/api/publico/catalogo/CAB-003']);
  });

  it('devuelve HTTP 404 y un mensaje visible si el código no está en el catálogo público', async () => {
    instalarFetch({});
    const { estado, html } = await solicitar('XXX-999');
    expect(estado).toBe(404);
    expect(html.querySelector('h1').textContent).toBe('Producto no encontrado');
    expect(html.querySelector('link[rel="canonical"]')).toBeNull();
    expect(meta(html, 'image')).toBeUndefined();
  });

  it('distingue los fallos temporales de una ficha retirada', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    instalarFetch({ '/api/publico/catalogo/CAB-002': () => [{}, 500] });
    const { estado } = await solicitar('CAB-002');
    expect(estado).toBe(503);
  });
});

describe('Imagen de la ficha', () => {
  const imagen = crearImagenFicha(process.cwd(), env);

  it('prioriza la foto del panel sobre la incluida y prepara un JPEG', async () => {
    const original = await sharp({ create: { width: 20, height: 20, channels: 3, background: 'red' } }).webp().toBuffer();
    const fotoPublica = `${env.VITE_API_URL}/uploads/fragancias/cab-002.webp`;
    const fetch = vi.fn(async () => new Response(original, { headers: { 'Content-Type': 'image/webp' } }));
    vi.stubGlobal('fetch', fetch);
    const jpeg = await imagen(fragancia('CAB-002', '212 MEN NYC', 'Caballero', 'Disponible', { imagen_url: fotoPublica }));
    expect(fetch.mock.calls[0][0].href).toBe(fotoPublica);
    expect(await sharp(jpeg).metadata()).toMatchObject({ format: 'jpeg', width: 600, height: 600 });
    const { dominant } = await sharp(jpeg).stats();
    expect(dominant.r).toBeGreaterThan(200);
    expect(dominant.b).toBeLessThan(50);
  });

  it('sirve el respaldo de Morazul cuando tampoco hay foto incluida', async () => {
    const respaldo = await imagen(fragancia('XXX-999', 'Fragancia sin foto'));
    const incluida = await imagen(fragancia('CAB-002', '212 MEN NYC'));
    expect(await sharp(respaldo).metadata()).toMatchObject({ format: 'jpeg', width: 600, height: 600 });
    expect(respaldo.equals(incluida)).toBe(false);
  });
});
