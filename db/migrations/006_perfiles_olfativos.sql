-- Añade un perfil editable y carga descripciones iniciales por código del catálogo.
-- Los perfiles son aproximaciones de la fragancia de referencia. Los perfiles
-- con identificación o notas inciertas se marcan para revisión en el panel.
-- Las ocasiones son sugerencias de uso. La carga nunca reemplaza un perfil editado.
BEGIN;

ALTER TABLE fragancia
    ADD COLUMN IF NOT EXISTS familia_olfativa VARCHAR(80),
    ADD COLUMN IF NOT EXISTS notas_olfativas VARCHAR(400),
    ADD COLUMN IF NOT EXISTS ocasiones VARCHAR(240),
    ADD COLUMN IF NOT EXISTS estado_perfil_olfativo VARCHAR(16)
        CHECK (estado_perfil_olfativo IN ('confirmado', 'orientativo', 'por_revisar'));

WITH perfiles(codigo, familia, notas, ocasiones, estado) AS (VALUES
    ('CAB-001', 'Ámbar especiada', 'Pimienta negra, vainilla, ámbar y maderas', 'Noches frescas y salidas', 'orientativo'),
    ('CAB-002', 'Amaderada verde', 'Hojas verdes, cítricos y maderas claras', 'Oficina y planes urbanos de día', 'orientativo'),
    ('CAB-003', 'Amaderada especiada', 'Cítricos verdes, menta, especias y maderas', 'Fiestas y salidas nocturnas', 'orientativo'),
    ('CAB-004', 'Aromática cítrica', 'Cítricos, lavanda, hierbas y almizcle', 'Uso diario y planes informales', 'orientativo'),
    ('CAB-005', 'Ámbar avainillada', 'Manzana, canela, vainilla y haba tonka', 'Fiestas, citas y noches frescas', 'orientativo'),
    ('CAB-006', 'Acuática aromática', 'Cítricos, acorde marino, hierbas y cedro', 'Días cálidos, oficina y aire libre', 'orientativo'),
    ('CAB-007', 'Acuática amaderada', 'Bergamota, acorde marino, incienso y pachulí', 'Cenas y reuniones de tarde o noche', 'orientativo'),
    ('CAB-008', 'Amaderada fresca', 'Mandarina, acorde marino, cedro y haba tonka', 'Día, oficina y planes casuales', 'orientativo'),
    ('CAB-009', 'Gourmand amaderada', 'Café, caramelo, pachulí y vainilla', 'Noches frescas y salidas', 'orientativo'),
    ('CAB-010', 'Ámbar especiada', 'Pimienta, cacao, haba tonka y maderas', 'Citas y eventos nocturnos', 'orientativo'),
    ('CAB-011', 'Ámbar gourmand', 'Limón, praliné, canela y maderas', 'Fiestas y salidas de noche', 'orientativo'),
    ('CAB-012', 'Amaderada aromática', 'Toronja, jengibre, incienso y maderas', 'Oficina, reuniones y cenas', 'orientativo'),
    ('CAB-013', 'Acuática aromática', 'Mandarina, acorde de algas y ámbar', 'Clima cálido y salidas de día', 'orientativo'),
    ('CAB-014', 'Amaderada ámbar', 'Bergamota, vetiver, maderas suaves y ámbar', 'Oficina y reuniones de tarde', 'orientativo'),
    ('CAB-015', 'Amaderada frutal', 'Limón, piña, abedul y pachulí', 'Reuniones y salidas de tarde o noche', 'orientativo'),
    ('CAB-016', 'Chipre frutal', 'Bergamota, piña, abedul y almizcle', 'Reuniones formales y ocasiones especiales', 'orientativo'),
    ('CAB-017', 'Ámbar especiada', 'Especias dulces, maderas y ámbar', 'Tardes y noches frescas', 'por_revisar'),
    ('CAB-018', 'Amaderada con cuero', 'Violeta verde, maderas, especias y cuero', 'Cenas y noches frescas', 'orientativo'),
    ('CAB-019', 'Ámbar frutal', 'Melón, piña, vainilla y almizcle', 'Eventos y salidas de tarde', 'orientativo'),
    ('CAB-020', 'Aromática verde', 'Manzana verde, lavanda, hierbas y maderas', 'Uso diario, estudio y oficina', 'orientativo'),
    ('CAB-021', 'Amaderada especiada', 'Manzana, canela, vainilla y maderas', 'Oficina, reuniones y cenas', 'orientativo'),
    ('CAB-022', 'Acuática amaderada', 'Toronja, acorde marino, laurel y maderas', 'Día, calor y salidas informales', 'orientativo'),
    ('CAB-023', 'Ámbar avainillada', 'Limón, pimienta rosa, vainilla y haba tonka', 'Citas y fiestas de noche', 'orientativo'),
    ('CAB-024', 'Cítrica amaderada', 'Yuzu, cítricos, especias y vetiver', 'Oficina, mediodía y clima cálido', 'orientativo'),
    ('CAB-025', 'Amaderada aromática', 'Acorde fresco, especias y maderas', 'Uso diario y citas informales', 'por_revisar'),
    ('CAB-026', 'Amaderada floral', 'Toronja, flores blancas, cedro y cuero suave', 'Día, clima cálido y oficina', 'orientativo'),
    ('CAB-027', 'Amaderada verde', 'Manzana verde, acordes verdes y vetiver', 'Día y planes casuales', 'orientativo'),
    ('CAB-028', 'Ámbar amaderada', 'Especias, miel, incienso y pachulí', 'Cenas y clima fresco', 'orientativo'),
    ('CAB-029', 'Ámbar aromática', 'Menta, lavanda, vainilla y haba tonka', 'Citas y salidas nocturnas', 'orientativo'),
    ('CAB-030', 'Cítrica aromática', 'Toronja, cítricos, romero y almizcle', 'Clima cálido y planes de día', 'orientativo'),
    ('CAB-031', 'Ámbar cítrica', 'Mandarina, caramelo, haba tonka y maderas', 'Fiestas y salidas de tarde', 'orientativo'),
    ('CAB-032', 'Amaderada especiada', 'Pimienta rosa, pera, rosa y vetiver', 'Citas y reuniones de tarde', 'orientativo'),
    ('CAB-033', 'Acuática verde', 'Manzana verde, hojas verdes, acorde acuático y cedro', 'Clima cálido, día y oficina', 'orientativo'),
    ('CAB-034', 'Frutal acuática', 'Sandía, frutas frescas, acorde acuático y maderas', 'Días cálidos y salidas casuales', 'orientativo'),
    ('CAB-035', 'Ámbar especiada', 'Mandarina, canela, ámbar y cuero', 'Fiestas y salidas por la noche', 'orientativo'),
    ('CAB-036', 'Amaderada gourmand', 'Ciruela, avellana, miel y maderas', 'Citas y noches frescas', 'orientativo'),
    ('CAB-037', 'Ámbar amaderada', 'Oud, rosa, incienso y un toque frutal', 'Eventos de noche y clima fresco', 'orientativo'),
    ('CAB-038', 'Amaderada frutal', 'Mango, hojas verdes y maderas claras', 'Días cálidos y salidas casuales', 'orientativo'),
    ('CAB-039', 'Acuática aromática', 'Melón, pepino, salvia y maderas', 'Día, calor y oficina', 'orientativo'),
    ('CAB-040', 'Amaderada especiada', 'Toronja, frutos rojos, azafrán y maderas', 'Tardes y salidas informales', 'orientativo'),
    ('CAB-041', 'Ámbar especiada', 'Jengibre, vainilla, resinas y maderas', 'Citas y noches frescas', 'orientativo'),
    ('CAB-042', 'Ámbar aromática', 'Bergamota, sándalo, vainilla y resinas', 'Cenas y eventos nocturnos', 'orientativo'),
    ('CAB-043', 'Ámbar especiada', 'Cítricos, lavanda, especias y ámbar', 'Oficina y reuniones de tarde', 'orientativo'),
    ('CAB-044', 'Amaderada especiada', 'Bambú, bergamota, cedro y almizcle', 'Oficina y uso diario', 'orientativo'),
    ('CAB-045', 'Aromática amaderada', 'Acordes verdes frescos, lavanda y maderas', 'Día y planes al aire libre', 'orientativo'),
    ('CAB-046', 'Cítrica aromática', 'Menta, toronja, lavanda y frutas frescas', 'Uso diario y planes al aire libre', 'orientativo'),
    ('CAB-047', 'Aromática avainillada', 'Menta, manzana, vainilla y haba tonka', 'Fiestas y noches frescas', 'orientativo'),
    ('CAB-048', 'Amaderada aromática', 'Hojas de violeta, acorde mineral, salvia y vetiver', 'Reuniones y salidas de tarde o noche', 'orientativo'),
    ('DAM-001', 'Ámbar floral', 'Pimienta rosa, flores dulces, vainilla y almizcle', 'Citas y noches frescas', 'orientativo'),
    ('DAM-002', 'Floral frutal', 'Acorde espumoso, flores suaves y maderas', 'Celebraciones y salidas de tarde', 'orientativo'),
    ('DAM-003', 'Floral fresca', 'Flores de pétalo fresco, frutas ligeras y almizcle', 'Uso diario y clima cálido', 'orientativo'),
    ('DAM-004', 'Ámbar floral', 'Frutas oscuras, flores y un fondo cálido', 'Tardes frescas y salidas', 'orientativo'),
    ('DAM-005', 'Ámbar gourmand', 'Pachulí, praliné, chocolate y vainilla', 'Noches frescas y ocasiones especiales', 'orientativo'),
    ('DAM-006', 'Gourmand almizclada', 'Lavanda, coco, crema dulce y almizcle', 'Uso casual y clima templado', 'orientativo'),
    ('DAM-007', 'Floral frutal', 'Maracuyá, frutas frescas, peonía y vainilla suave', 'Días cálidos y salidas casuales', 'orientativo'),
    ('DAM-008', 'Floral gourmand', 'Fresa, frutos rojos, jazmín y vainilla', 'Citas y salidas de tarde', 'orientativo'),
    ('DAM-009', 'Floral frutal', 'Bergamota, granada, hibisco y almizcle', 'Días cálidos y reuniones casuales', 'orientativo'),
    ('DAM-010', 'Ámbar floral', 'Cítricos, rosa, praliné y cuero suave', 'Reuniones y citas de tarde', 'orientativo'),
    ('DAM-011', 'Floral frutal', 'Frutas jugosas, flores dulces y ámbar', 'Salidas informales y tardes templadas', 'orientativo'),
    ('DAM-012', 'Chipre ámbar', 'Naranja, rosa, jazmín y pachulí', 'Oficina, reuniones y cenas', 'orientativo'),
    ('DAM-013', 'Floral frutal', 'Manzana, grosella negra, flores y maderas', 'Día, oficina y reuniones', 'orientativo'),
    ('DAM-014', 'Frutal acuática', 'Sandía, frutas jugosas y acorde acuático', 'Calor y planes al aire libre', 'orientativo'),
    ('DAM-015', 'Floral gourmand', 'Mango, jazmín, incienso y vainilla', 'Eventos y salidas de tarde', 'orientativo'),
    ('DAM-016', 'Gourmand frutal', 'Kiwi, lichi, acorde de pastel y chocolate blanco', 'Salidas casuales y tardes frescas', 'orientativo'),
    ('DAM-017', 'Floral empolvada', 'Violeta, rosa, vainilla y almizcle blanco', 'Oficina y reuniones de día', 'orientativo'),
    ('DAM-018', 'Ámbar floral', 'Nardo, jazmín, cacao y haba tonka', 'Cenas y fiestas de noche', 'orientativo'),
    ('DAM-019', 'Floral avainillada', 'Bergamota, peonía, ylang-ylang y vainilla', 'Citas de día y celebraciones', 'orientativo'),
    ('DAM-020', 'Floral frutal', 'Lichi, grosella roja, rosa y vainilla', 'Citas y salidas de tarde', 'orientativo'),
    ('DAM-021', 'Floral frutal', 'Frutas amarillas, flores y ámbar suave', 'Uso casual y planes de tarde', 'orientativo'),
    ('DAM-022', 'Floral acuática', 'Violeta, acorde marino, flores y vainilla suave', 'Día y planes casuales', 'orientativo'),
    ('DAM-023', 'Floral frutal', 'Maracuyá, melocotón, flores y almizcle', 'Clima cálido y salidas informales', 'orientativo'),
    ('DAM-024', 'Floral ámbar', 'Flores y un fondo cálido', 'Citas y eventos de tarde', 'por_revisar'),
    ('DAM-025', 'Floral acuática', 'Loto, flores blancas y maderas suaves', 'Oficina, calor y planes de día', 'orientativo'),
    ('DAM-026', 'Floral', 'Flores blancas, jazmín, ylang-ylang y frutas suaves', 'Celebraciones y reuniones formales', 'orientativo'),
    ('DAM-027', 'Floral gourmand', 'Pera, iris, praliné y vainilla', 'Citas y clima fresco', 'orientativo'),
    ('DAM-028', 'Floral frutal', 'Naranja, melocotón, jazmín y vainilla suave', 'Día y salidas casuales', 'orientativo'),
    ('DAM-029', 'Floral amielada', 'Frambuesa, flores blancas, miel y pachulí', 'Citas y fiestas de tarde o noche', 'orientativo'),
    ('DAM-030', 'Cítrica floral', 'Limón, manzana verde, jazmín y cedro', 'Días calurosos y aire libre', 'orientativo'),
    ('DAM-031', 'Gourmand frutal', 'Pera, mandarina, vainilla y almizcle', 'Salidas casuales y tardes frescas', 'orientativo'),
    ('DAM-032', 'Floral almizclada', 'Manzana, mandarina, peonía y almizcle', 'Uso diario y clima cálido', 'orientativo'),
    ('DAM-033', 'Floral', 'Rosa, pétalos suaves y maderas', 'Citas de día y celebraciones', 'por_revisar'),
    ('DAM-034', 'Floral gourmand', 'Acorde de leche de rosas, merengue, almendra y vainilla', 'Citas y tardes frescas', 'orientativo'),
    ('DAM-035', 'Ámbar floral', 'Vainilla salada, jazmín, acorde fresco y ámbar', 'Eventos y citas de tarde', 'orientativo'),
    ('DAM-036', 'Floral frutal', 'Manzana, melón, melocotón y flores', 'Día y clima cálido', 'orientativo'),
    ('DAM-037', 'Floral frutal', 'Frutas frescas, flores suaves y almizcle', 'Día y clima cálido', 'por_revisar'),
    ('DAM-038', 'Chipre gourmand', 'Miel, gardenia, naranja sanguina y pachulí', 'Fiestas y cenas', 'orientativo'),
    ('DAM-039', 'Floral solar', 'Ylang-ylang, tiaré, coco y vainilla', 'Vacaciones y tardes de clima cálido', 'orientativo'),
    ('DAM-040', 'Floral frutal', 'Frutas oscuras, flores y fondo amaderado suave', 'Tardes y salidas casuales', 'por_revisar'),
    ('DAM-041', 'Floral cítrica', 'Cítricos, hojas de té, flores y maderas suaves', 'Uso diario y clima cálido', 'orientativo'),
    ('DAM-042', 'Ámbar floral', 'Flores, acordes empolvados y fondo cálido', 'Reuniones de tarde y clima fresco', 'por_revisar'),
    ('DAM-043', 'Floral amaderada', 'Flores, verdes y fondo amaderado', 'Día y reuniones informales', 'por_revisar'),
    ('DAM-044', 'Floral empolvada', 'Rosa, iris, vainilla y cuero suave', 'Citas y reuniones de tarde', 'por_revisar'),
    ('DAM-045', 'Gourmand frutal', 'Frutos rojos, mandarina, acorde de caramelo y vainilla', 'Salidas informales y tardes frescas', 'orientativo'),
    ('DAM-046', 'Ámbar avainillada', 'Acorde tropical, flores suaves, vainilla y almizcle', 'Uso casual y tardes templadas', 'orientativo'),
    ('DAM-047', 'Floral tropical', 'Mango, coco, flores blancas y vainilla', 'Días cálidos y vacaciones', 'orientativo'),
    ('DAM-048', 'Amaderada gourmand', 'Melocotón, jazmín, caramelo y pachulí', 'Tardes frescas y salidas casuales', 'orientativo'),
    ('DAM-049', 'Floral gourmand', 'Frutas jugosas, flores blancas, vainilla y almizcle', 'Salidas informales y tardes templadas', 'orientativo'),
    ('UNI-001', 'Ámbar floral', 'Rosa, pimienta rosa, oud y vainilla', 'Eventos y noches frescas', 'orientativo'),
    ('UNI-002', 'Ámbar amaderada', 'Azafrán, jazmín, ámbar y maderas claras', 'Eventos y salidas de tarde o noche', 'orientativo'),
    ('UNI-003', 'Cítrica aromática', 'Limón, bergamota, té verde y almizcle', 'Uso diario y clima cálido', 'orientativo'),
    ('UNI-004', 'Aromática fresca', 'Cítricos, té verde, grosella negra y almizcle', 'Oficina y planes de día', 'orientativo'),
    ('UNI-005', 'Ámbar gourmand', 'Piña, crema dulce, especias y vainilla', 'Citas y clima fresco', 'orientativo'),
    ('UNI-006', 'Ámbar gourmand', 'Canela, dátiles, praliné y vainilla', 'Cenas y noches frescas', 'orientativo'),
    ('UNI-007', 'Ámbar amaderada', 'Oud, especias y maderas oscuras', 'Eventos de noche', 'por_revisar'),
    ('UNI-008', 'Gourmand amaderada', 'Frutas, crema dulce y maderas suaves', 'Tardes frescas y salidas casuales', 'por_revisar'),
    ('UNI-009', 'Amaderada aromática', 'Sándalo, cedro, cardamomo y cuero', 'Oficina y reuniones informales', 'orientativo'),
    ('UNI-010', 'Frutal amaderada', 'Manzana, lichi, ciruela y pachulí', 'Tardes y salidas casuales', 'orientativo'),
    ('RVH-001', 'Amaderada aromática', 'Acorde fresco, especias suaves y maderas', 'Oficina y uso diario', 'por_revisar'),
    ('RVH-002', 'Amaderada especiada', 'Acordes especiados y maderas', 'Salidas de tarde o noche', 'por_revisar'),
    ('RVH-003', 'Amaderada aromática', 'Frescura aromática y maderas', 'Uso diario y planes casuales', 'por_revisar'),
    ('RVH-004', 'Aromática fresca', 'Acordes frescos y maderas claras', 'Día y planes informales', 'por_revisar'),
    ('RVH-005', 'Ámbar amaderada', 'Acordes cálidos, especias suaves y maderas', 'Tardes frescas y salidas', 'por_revisar'),
    ('RVD-001', 'Floral ámbar', 'Acordes florales y fondo cálido', 'Reuniones de tarde', 'por_revisar'),
    ('RVD-002', 'Floral fresca', 'Acordes florales suaves y frescura ligera', 'Uso diario y clima cálido', 'por_revisar'),
    ('RVD-003', 'Floral verde', 'Acordes florales y verdes suaves', 'Uso diario y planes de día', 'por_revisar'),
    ('RVD-004', 'Floral frutal', 'Acordes frutales y florales', 'Tardes templadas y salidas casuales', 'por_revisar'),
    ('RVD-005', 'Ámbar floral', 'Flores dulces y fondo cálido', 'Citas y salidas de tarde', 'por_revisar'),
    ('NIA-001', 'Frutal dulce', 'Acorde de frutas dulces', 'Día y planes informales', 'por_revisar'),
    ('NIA-002', 'Floral frutal', 'Acordes florales ligeros y frescura frutal', 'Día y clima cálido', 'por_revisar'),
    ('NIA-003', 'Frutal dulce', 'Acorde frutal suave con un toque dulce', 'Día y planes casuales', 'por_revisar'),
    ('NIA-004', 'Floral frutal', 'Acorde frutal dulce y flores suaves', 'Día y planes casuales', 'por_revisar'),
    ('NIA-005', 'Frutal dulce', 'Acorde de fresa dulce', 'Día y celebraciones informales', 'por_revisar'),
    ('NIO-001', 'Almizclada suave', 'Acorde limpio y empolvado', 'Uso diario y planes tranquilos', 'por_revisar'),
    ('NIO-002', 'Frutal fresca', 'Acorde frutal ligero', 'Día y planes casuales', 'por_revisar'),
    ('NIO-003', 'Aromática fresca', 'Acorde fresco ligero', 'Día y planes informales', 'por_revisar')
)
UPDATE fragancia AS f
   SET familia_olfativa = p.familia,
       notas_olfativas = p.notas,
       ocasiones = p.ocasiones,
       estado_perfil_olfativo = p.estado
  FROM perfiles AS p
 WHERE f.codigo = p.codigo
   AND f.estado_perfil_olfativo IS NULL
   AND f.familia_olfativa IS NULL
   AND f.notas_olfativas IS NULL
   AND f.ocasiones IS NULL;

-- Las fragancias agregadas fuera del catálogo original conservan su ficha.
UPDATE fragancia
   SET estado_perfil_olfativo = CASE
       WHEN COALESCE(familia_olfativa, notas_olfativas, ocasiones) IS NULL THEN 'confirmado'
       ELSE 'por_revisar'
   END
 WHERE estado_perfil_olfativo IS NULL;

ALTER TABLE fragancia
    ALTER COLUMN estado_perfil_olfativo SET DEFAULT 'confirmado',
    ALTER COLUMN estado_perfil_olfativo SET NOT NULL;

COMMIT;
