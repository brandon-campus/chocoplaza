-- =====================================================================
-- Datos de prueba coherentes con Quibdó (2 dic 2026). Script de una sola vez, NO es migración.
--
-- Los 3 negocios que había (LimaLimón, Labora, Envica) pertenecen a cuentas reales de prueba
-- y LimaLimón tiene los 2 pedidos del flujo probado (la base no deja borrar un negocio con
-- pedidos). Por eso se reconvierten en lugar de borrarse: conservan id y dueño, se les cambia
-- todo lo demás y se borran sus productos e historias. Los otros 5 negocios son nuevos, sin dueño.
--   LimaLimón (universidad.candia) → Moda Atrato
--   Labora (aibuilder1999)         → Carnes del Atrato
--   Envica (laboraedtech)          → Tienda Doña Nelly (pasa a verificado)
-- Cerrados para probar el filtro: Ferretería El Progreso y Belleza Afro Quibdó.
-- =====================================================================
do $$
declare
  img text := 'https://images.unsplash.com/photo-';
  cov text := '?w=1200&h=600&fit=crop&auto=format&q=70';
  pic text := '?w=800&h=600&fit=crop&auto=format&q=70';
  b_carnes uuid := '18ef31b0-ec6a-4517-bfea-8fa309245db8';
  b_nelly  uuid := '8cc83a69-7395-4938-8f0f-a3349343c7e1';
  b_moda   uuid := 'f451b0cc-d1fc-403d-a89f-b4e56b11663b';
  b_perla uuid; b_ferre uuid; b_belleza uuid; b_hotel uuid; b_bufete uuid;
  p uuid;
begin
  -- 1. Limpiar lo incoherente de los 3 negocios existentes
  delete from public.products where business_id in (b_carnes, b_nelly, b_moda);
  delete from public.stories where business_id in (b_carnes, b_nelly, b_moda);

  -- 2. Reconvertir los 3 negocios con dueño
  update public.businesses set slug = 'carnes-del-atrato', name = 'Carnes del Atrato', category = 'alimentacion',
    subcategory = 'Carnicería', zone = 'Medrano', address = 'Barrio Medrano, Quibdó',
    description = 'Carne de res, cerdo y pollo fresca todos los días. Cortes a tu gusto.',
    hours = 'Lun a sáb 6:00 a.m. - 4:00 p.m.', delivery_time = '30-45 min', sale_unit = 'Presentación',
    is_open = true, verification = 'verificado', cover_url = img || '1607623814075-e51df1bdc82f' || cov
  where id = b_carnes;

  update public.businesses set slug = 'tienda-dona-nelly', name = 'Tienda Doña Nelly', category = 'alimentacion',
    subcategory = 'Tienda de barrio', zone = 'Yesca Grande', address = 'Barrio Yesca Grande, Quibdó',
    description = 'La tienda del barrio: mercado, granos, aseo y lo del día a día.',
    hours = 'Todos los días 6:00 a.m. - 9:00 p.m.', delivery_time = '20-40 min', sale_unit = 'Presentación',
    is_open = true, verification = 'verificado', cover_url = img || '1542838132-92c53300491e' || cov
  where id = b_nelly;

  update public.businesses set slug = 'moda-atrato', name = 'Moda Atrato', category = 'comercio',
    subcategory = 'Ropa', zone = 'Centro', address = 'Centro, Quibdó',
    description = 'Ropa y accesorios con estampados del Pacífico, hechos en Quibdó.',
    hours = 'Lun a sáb 9:00 a.m. - 7:00 p.m.', delivery_time = '45-60 min', sale_unit = 'Talla',
    is_open = true, verification = 'verificado', cover_url = img || '1441986300917-64674bd600d8' || cov
  where id = b_moda;

  -- 3. Negocios nuevos (sin dueño)
  insert into public.businesses (slug, name, category, subcategory, zone, address, description, hours, delivery_time, sale_unit, is_open, verification, plan, cover_url)
  values ('restaurante-la-perla', 'Restaurante La Perla', 'alimentacion', 'Restaurante', 'Centro', 'Centro, Quibdó',
    'Comida típica chocoana: pescado, encocados y sancochos al almuerzo.',
    'Todos los días 11:00 a.m. - 4:00 p.m.', '40-60 min', 'Porción', true, 'verificado', 'basico', img || '1517248135467-4c7edcad34c4' || cov)
  returning id into b_perla;

  insert into public.businesses (slug, name, category, subcategory, zone, address, description, hours, delivery_time, sale_unit, is_open, verification, plan, cover_url)
  values ('ferreteria-el-progreso', 'Ferretería El Progreso', 'comercio', 'Ferretería', 'Kennedy', 'Barrio Kennedy, Quibdó',
    'Materiales de construcción, herramientas y eléctricos.',
    'Lun a sáb 7:00 a.m. - 6:00 p.m.', '60-90 min', 'Presentación', false, 'verificado', 'basico', img || '1581783898377-1c85bf937427' || cov)
  returning id into b_ferre;

  insert into public.businesses (slug, name, category, subcategory, zone, address, description, hours, delivery_time, sale_unit, is_open, verification, plan, cover_url)
  values ('belleza-afro-quibdo', 'Belleza Afro Quibdó', 'comercio', 'Salón de belleza', 'La Playita', 'Barrio La Playita, Quibdó',
    'Productos para el cuidado del cabello afro y rizado.',
    'Mar a sáb 9:00 a.m. - 7:00 p.m.', '45-60 min', 'Presentación', false, 'verificado', 'basico', img || '1560066984-138dadb4c035' || cov)
  returning id into b_belleza;

  insert into public.businesses (slug, name, category, subcategory, zone, address, description, hours, delivery_time, sale_unit, is_open, verification, plan, cover_url)
  values ('hotel-los-robles', 'Hotel Los Robles', 'hoteleria', 'Hotel', 'Centro', 'Centro, Quibdó',
    'Habitaciones con aire acondicionado y wifi, a pasos del malecón.',
    'Recepción 24 horas', null, 'Presentación', true, 'verificado', 'basico', img || '1566073771259-6a8506099945' || cov)
  returning id into b_hotel;

  insert into public.businesses (slug, name, category, subcategory, zone, address, description, hours, delivery_time, sale_unit, is_open, verification, plan, cover_url)
  values ('bufete-mosquera', 'Bufete Mosquera', 'servicios', 'Asesoría jurídica', 'Centro', 'Centro, Quibdó',
    'Asesoría en derecho laboral, familia y contratos.',
    'Lun a vie 8:00 a.m. - 12:00 m. y 2:00 - 6:00 p.m.', null, 'Presentación', true, 'verificado', 'basico', img || '1554224155-6726b3ff858f' || cov)
  returning id into b_bufete;

  -- 4. Productos con carrito (una opción y su variante con precio)
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_carnes, 'Bandeja de pulpa', 'Pulpa de res sin hueso, lista para asar o guisar.', 'Presentación', img || '1603048297172-c92544798d5a' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '500 g', 12000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_carnes, 'Combo familiar', 'Res, cerdo y pollo surtidos para la semana.', 'Presentación', img || '1551028150-64b9f398f678' || pic, 2) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '2 kg', 48000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_carnes, 'Pechuga de pollo', 'Pechuga fresca, entera o en filetes.', 'Presentación', img || '1607623814075-e51df1bdc82f' || pic, 3) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '1 kg', 18000, 0);

  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_perla, 'Encocado de pescado', 'Pescado en salsa de coco con arroz, patacón y ensalada.', 'Porción', img || '1504674900247-0877df9cc836' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Plato', 24000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_perla, 'Sancocho de bocachico', 'Sancocho tradicional con bocachico, plátano y yuca.', 'Porción', img || '1512621776951-a57141f2eefd' || pic, 2) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Plato', 22000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_perla, 'Arroz clavado', 'Arroz con queso costeño y longaniza, receta chocoana.', 'Porción', img || '1546069901-ba9599a7e63c' || pic, 3) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Plato', 20000, 0);

  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_nelly, 'Canasta básica', 'Arroz, aceite, panela, granos, huevos y aseo para la semana.', 'Presentación', img || '1542838132-92c53300491e' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Canasta', 85000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_nelly, 'Arroz', 'Arroz blanco de grano largo.', 'Presentación', img || '1542838132-92c53300491e' || pic, 2) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '5 kg', 22000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_nelly, 'Aceite', 'Aceite vegetal para cocinar.', 'Presentación', img || '1542838132-92c53300491e' || pic, 3) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '1 L', 14000, 0);

  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_ferre, 'Cemento', 'Cemento gris de uso general.', 'Presentación', img || '1581783898377-1c85bf937427' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Bulto 50 kg', 32000, 0);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_ferre, 'Juego de destornilladores', 'Seis piezas, punta de estrella y pala.', 'Presentación', img || '1581783898377-1c85bf937427' || pic, 2) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, '6 piezas', 45000, 0);

  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_moda, 'Camisa de lino', 'Camisa fresca de lino con estampado del Pacífico.', 'Talla', img || '1441986300917-64674bd600d8' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'S', 180000, 0), (p, 'M', 180000, 1), (p, 'L', 180000, 2);
  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_moda, 'Turbante estampado', 'Turbante en tela africana, hecho a mano.', 'Talla', img || '1441986300917-64674bd600d8' || pic, 2) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Única', 90000, 0);

  insert into public.products (business_id, name, description, option_name, image_url, sort) values
    (b_belleza, 'Kit de cuidado capilar', 'Champú, acondicionador y crema para peinar para cabello rizado.', 'Presentación', img || '1522337360788-8b13dee7a37e' || pic, 1) returning id into p;
  insert into public.product_variants (product_id, label, price, sort) values (p, 'Kit', 75000, 0);

  -- 5. Sin carrito (se coordina por chat): precio base y unidad
  insert into public.products (business_id, name, description, unit, base_price, price_from, image_url, sort) values
    (b_hotel, 'Habitación sencilla', 'Cama sencilla, baño privado, aire acondicionado y wifi.', 'noche', 140000, false, img || '1611892440504-42a792e24d32' || pic, 1),
    (b_hotel, 'Habitación doble', 'Dos camas o cama doble, baño privado, aire acondicionado y wifi.', 'noche', 190000, false, img || '1582719478250-c89cae4dc85b' || pic, 2),
    (b_bufete, 'Consulta jurídica', 'Primera consulta para revisar tu caso. El valor final depende del trámite.', 'consulta', 80000, true, img || '1554224155-6726b3ff858f' || pic, 1);
end $$;
