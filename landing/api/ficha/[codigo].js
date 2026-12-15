import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { crearManejadorFichas } from '../../servidor/fichas.js';

const servir = crearManejadorFichas({
  env: process.env,
  plantilla: () => readFile(resolve('dist/index.html'), 'utf8'),
});

export default (req, res) => servir(req, res, req.query.codigo);
