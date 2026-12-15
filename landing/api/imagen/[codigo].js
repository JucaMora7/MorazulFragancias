import { crearImagenFicha } from '../../servidor/imagen-ficha.js';
import { crearManejadorFichas } from '../../servidor/fichas.js';

const servir = crearManejadorFichas({
  env: process.env,
  imagen: crearImagenFicha(process.cwd(), process.env),
});

export default (req, res) => servir(req, res, req.query.codigo);
