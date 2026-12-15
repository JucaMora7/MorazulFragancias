const { readFile } = require('node:fs/promises');
const path = require('node:path');
const config = require('../src/config');
const sequelize = require('../src/db');

async function migrar() {
  if (!config.db.nombre || !config.db.usuario || !config.db.clave) {
    throw new Error('Completa DB_NAME, DB_USER y DB_PASSWORD en el .env de la raíz.');
  }
  const archivo = path.join(__dirname, '..', '..', 'db', 'migrations', '006_perfiles_olfativos.sql');
  await sequelize.query(await readFile(archivo, 'utf8'));
  console.log(`Migración de perfiles olfativos aplicada a ${config.db.nombre}.`);
}

migrar()
  .catch((error) => {
    console.error('No se pudo aplicar la migración:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
