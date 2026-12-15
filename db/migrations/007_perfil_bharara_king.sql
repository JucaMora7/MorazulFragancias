-- Bharara King puede tener un código distinto en cada base porque se agregó desde el panel.
BEGIN;

CREATE TABLE IF NOT EXISTS migracion_aplicada (
    nombre TEXT PRIMARY KEY
);

WITH fragancias AS (
    SELECT id_fragancia
      FROM fragancia
     WHERE UPPER(BTRIM(nombre)) = 'BHARARA KING'
), aplicar AS (
    INSERT INTO migracion_aplicada (nombre)
    SELECT '007_perfil_bharara_king'
     WHERE EXISTS (SELECT 1 FROM fragancias)
    ON CONFLICT (nombre) DO NOTHING
    RETURNING nombre
)
UPDATE fragancia AS f
   SET familia_olfativa = 'Ámbar frutal',
       notas_olfativas = 'Naranja, bergamota, frutas dulces, vainilla y ámbar',
       ocasiones = 'Citas, celebraciones y salidas de tarde o noche',
       estado_perfil_olfativo = 'orientativo'
 WHERE f.id_fragancia IN (SELECT id_fragancia FROM fragancias)
   AND EXISTS (SELECT 1 FROM aplicar)
   AND f.familia_olfativa IS NULL
   AND f.notas_olfativas IS NULL
   AND f.ocasiones IS NULL;

COMMIT;
