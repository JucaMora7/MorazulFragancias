const { readFile } = require('node:fs/promises');
const path = require('node:path');
const config = require('../src/config');
const sequelize = require('../src/db');

async function migrar() {
  if (!config.db.nombre || !config.db.usuario || !config.db.clave) {
    throw new Error('Completa DB_NAME, DB_USER y DB_PASSWORD en el .env de la raíz.');
  }
  const carpeta = path.join(__dirname, '..', '..', 'db', 'migrations');
  for (const nombre of ['006_perfiles_olfativos.sql', '007_perfil_bharara_king.sql']) {
    await sequelize.query(await readFile(path.join(carpeta, nombre), 'utf8'));
  }
  console.log(`Migración de perfiles olfativos aplicada a ${config.db.nombre}.`);
}

migrar()
  .catch((error) => {
    console.error('No se pudo aplicar la migración:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
