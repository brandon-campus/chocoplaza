-- Seed de demostración generado desde src/data/mock.js (no es una migración).
-- Negocios sin dueño, ya verificados, para ver el catálogo antes del piloto.
-- Ejecutar después de las migraciones. Es idempotente por slug.

begin;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('carniceria-el-buen-corte', 'Carnicería El Buen Corte', 'alimentacion', 'Carnicería', 'Carne de res, cerdo y pollo fresca todos los días. Todo empacado en bandejas de peso y precio fijo, listo para tu cocina.', 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 6:00 a. m. – 6:00 p. m.', 'Barrio Roma', 'Cra. 5 # 24-18, Barrio Roma', '314 555 0101', '30–45 min', 'premium', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('restaurante-sabor-pacifico', 'Restaurante Sabor Pacífico', 'alimentacion', 'Restaurante', 'Comida del Pacífico hecha en casa: pescado frito, encocados, arroz con coco y almuerzo ejecutivo de lunes a sábado.', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=800&fit=crop&auto=format&q=70', 'Todos los días · 11:00 a. m. – 9:00 p. m.', 'Centro', 'Calle 26 # 4-12, Centro', '314 555 0102', '35–50 min', 'premium', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('panaderia-la-esquina', 'Panadería La Esquina', 'alimentacion', 'Panadería', 'Pan del día, tortas y pandebono recién salidos del horno.', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&h=600&fit=crop&auto=format&q=70', 'Todos los días · 5:30 a. m. – 8:00 p. m.', 'Pandeyuca', 'Calle 31 # 8-40, Pandeyuca', '314 555 0103', '25–35 min', 'medio', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('fruver-dona-eulalia', 'Fruver Doña Eulalia', 'alimentacion', 'Mercado y frutas', 'Frutas, verduras y plátano frescos para el mercado de la semana.', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 7:00 a. m. – 1:00 p. m.', 'Niño Jesús', 'Cra. 2 # 18-05, Niño Jesús', '314 555 0104', '30–45 min', 'basico', 'verificado', false)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('ferreteria-el-atrato', 'Ferretería El Atrato', 'comercio', 'Ferretería', 'Herramientas, material eléctrico y de plomería para el arreglo de la casa.', 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 7:30 a. m. – 6:00 p. m.', 'Centro', 'Cra. 1 # 22-30, Centro', '314 555 0105', '40–60 min', 'medio', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('moda-afro-quibdo', 'Moda Afro Quibdó', 'comercio', 'Ropa', 'Ropa con estampados afro hecha por diseñadoras de Quibdó.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 9:00 a. m. – 7:00 p. m.', 'Centro', 'Calle 25 # 3-50, Centro', '314 555 0106', '45–60 min', 'basico', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('artesanias-del-choco', 'Artesanías del Chocó', 'comercio', 'Artesanías', 'Canastos, tallas y bisutería hechos a mano por artesanos de la región.', null, 'Lun a vie · 9:00 a. m. – 5:00 p. m.', 'Alameda Reyes', 'Cra. 3 # 30-12, Alameda Reyes', '314 555 0107', '45–60 min', 'basico', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('hotel-rio-atrato', 'Hotel Río Atrato', 'hoteleria', 'Hotel', 'Habitaciones con aire acondicionado, piscina y desayuno incluido, a una cuadra del malecón.', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=600&fit=crop&auto=format&q=70', 'Recepción 24 horas', 'Centro', 'Malecón, Calle 24 # 1-10', '314 555 0108', null, 'premium', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('hostal-casa-pacifico', 'Hostal Casa Pacífico', 'hoteleria', 'Hostal', 'Hospedaje sencillo y tranquilo, ideal para viajes de trabajo.', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&h=600&fit=crop&auto=format&q=70', 'Recepción 7:00 a. m. – 10:00 p. m.', 'Cristo Rey', 'Calle 20 # 6-33, Cristo Rey', '314 555 0109', null, 'basico', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('electricista-jhon-mosquera', 'Jhon Mosquera · Electricista', 'servicios', 'Electricista', 'Instalaciones, revisiones y arreglos eléctricos en casas y locales. Más de 10 años de experiencia.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 7:00 a. m. – 6:00 p. m.', 'Toda la ciudad', 'Atiende a domicilio', '314 555 0110', null, 'medio', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('plomeria-rapida', 'Plomería Rápida', 'servicios', 'Plomería', 'Fugas, destapes e instalación de grifería.', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=1200&h=600&fit=crop&auto=format&q=70', 'Todos los días · 7:00 a. m. – 8:00 p. m.', 'Toda la ciudad', 'Atiende a domicilio', '314 555 0111', null, 'basico', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('salon-afro-estilo', 'Salón Afro Estilo', 'servicios', 'Belleza', 'Trenzas, peinados afro, cepillados y manicure.', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=600&fit=crop&auto=format&q=70', 'Mar a dom · 9:00 a. m. – 7:00 p. m.', 'Medrano', 'Calle 28 # 9-21, Medrano', '314 555 0112', null, 'medio', 'verificado', true)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('barberia-el-parche', 'Barbería El Parche', 'servicios', 'Barbería', 'Cortes, barba y diseños.', 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a sáb · 10:00 a. m. – 8:00 p. m.', 'Kennedy', 'Cra. 7 # 15-02, Kennedy', '314 555 0113', null, 'basico', 'verificado', false)
on conflict (slug) do nothing;

insert into public.businesses (slug, name, category, subcategory, description, cover_url, hours, zone, address, phone, delivery_time, plan, verification, is_open)
values ('contadora-yuliana-palacios', 'Yuliana Palacios · Contadora', 'servicios', 'Asesoría contable', 'Declaración de renta, contabilidad para negocios pequeños y trámites ante la DIAN.', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=600&fit=crop&auto=format&q=70', 'Lun a vie · 8:00 a. m. – 5:00 p. m.', 'Centro', 'Calle 27 # 5-08, oficina 203', '314 555 0114', null, 'basico', 'verificado', true)
on conflict (slug) do nothing;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Bandeja de pulpa de res', 'Pulpa de res fresca, sin grasa, lista para asar o guisar.', 'https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 1
  from public.businesses where slug = 'carniceria-el-buen-corte'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'carniceria-el-buen-corte' and x.name = 'Bandeja de pulpa de res')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('500 g', 14000, 16500::integer, 0),
  ('1 kg', 27000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Bandeja de churrasco', 'Corte grueso de res para la parrilla.', 'https://images.unsplash.com/photo-1551028150-64b9f398f678?w=800&h=600&fit=crop&auto=format&q=70', 'Tipo de corte', null, null, false, 2
  from public.businesses where slug = 'carniceria-el-buen-corte'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'carniceria-el-buen-corte' and x.name = 'Bandeja de churrasco')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Grueso · 500 g', 19000, null::integer, 0),
  ('Delgado · 500 g', 19000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Surtido para asado', 'Res, cerdo, chorizo y costilla para 4 personas.', 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 3
  from public.businesses where slug = 'carniceria-el-buen-corte'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'carniceria-el-buen-corte' and x.name = 'Surtido para asado')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Para 4 personas · 1,5 kg', 52000, null::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Almuerzo ejecutivo', 'Sopa del día, arroz, proteína, ensalada, tajadas y jugo natural.', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop&auto=format&q=70', 'Proteína', null, null, false, 4
  from public.businesses where slug = 'restaurante-sabor-pacifico'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'restaurante-sabor-pacifico' and x.name = 'Almuerzo ejecutivo')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Pollo', 15000, 18000::integer, 0),
  ('Res', 15000, 18000::integer, 1),
  ('Pescado', 17000, 20000::integer, 2)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Pescado frito con patacón', 'Pescado entero frito con patacón, arroz con coco y ensalada.', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=800&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 5
  from public.businesses where slug = 'restaurante-sabor-pacifico'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'restaurante-sabor-pacifico' and x.name = 'Pescado frito con patacón')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Plato completo', 28000, null::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Almuerzo saludable', 'Ensalada fresca con proteína a la plancha y aguacate.', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 6
  from public.businesses where slug = 'restaurante-sabor-pacifico'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'restaurante-sabor-pacifico' and x.name = 'Almuerzo saludable')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Plato', 18000, null::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Pan del día', 'Pan blanco o integral recién horneado.', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 7
  from public.businesses where slug = 'panaderia-la-esquina'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'panaderia-la-esquina' and x.name = 'Pan del día')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Paquete x6', 6000, null::integer, 0),
  ('Paquete x12', 11000, 12000::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Torta de chocolate', 'Torta húmeda de chocolate.', 'https://images.unsplash.com/photo-1534766555764-ce878a5e3a2b?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 8
  from public.businesses where slug = 'panaderia-la-esquina'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'panaderia-la-esquina' and x.name = 'Torta de chocolate')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Porción', 5000, null::integer, 0),
  ('Entera · 10 porciones', 45000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Canasta de frutas de la semana', 'Selección de frutas de temporada.', 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 9
  from public.businesses where slug = 'fruver-dona-eulalia'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'fruver-dona-eulalia' and x.name = 'Canasta de frutas de la semana')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Mediana', 25000, null::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Bandeja de verduras picadas', 'Verduras frescas lavadas y picadas, listas para cocinar.', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 10
  from public.businesses where slug = 'fruver-dona-eulalia'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'fruver-dona-eulalia' and x.name = 'Bandeja de verduras picadas')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Bandeja 1 kg', 8000, null::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Kit de herramientas básicas', 'Martillo, destornilladores, alicate, cinta métrica y puntillas.', 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', null, null, false, 11
  from public.businesses where slug = 'ferreteria-el-atrato'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'ferreteria-el-atrato' and x.name = 'Kit de herramientas básicas')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Kit completo', 85000, 98000::integer, 0)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Bombillo LED', 'Luz blanca, bajo consumo.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&h=600&fit=crop&auto=format&q=70', 'Potencia', null, null, false, 12
  from public.businesses where slug = 'ferreteria-el-atrato'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'ferreteria-el-atrato' and x.name = 'Bombillo LED')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('9 W', 7000, null::integer, 0),
  ('12 W', 9000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Camisa estampada', 'Algodón fresco con estampado afro.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=800&fit=crop&auto=format&q=70', 'Talla', null, null, false, 13
  from public.businesses where slug = 'moda-afro-quibdo'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'moda-afro-quibdo' and x.name = 'Camisa estampada')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('S', 65000, null::integer, 0),
  ('M', 65000, null::integer, 1),
  ('L', 65000, null::integer, 2)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Vestido largo', 'Vestido largo en tela estampada.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&auto=format&q=70', 'Talla', null, null, false, 14
  from public.businesses where slug = 'moda-afro-quibdo'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'moda-afro-quibdo' and x.name = 'Vestido largo')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('S', 120000, null::integer, 0),
  ('M', 120000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Canasto tejido a mano', 'Canasto en fibra natural, tejido por artesanas de la región.', null, 'Tamaño', null, null, false, 15
  from public.businesses where slug = 'artesanias-del-choco'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'artesanias-del-choco' and x.name = 'Canasto tejido a mano')
  returning id
)
insert into public.product_variants (product_id, label, price, old_price, sort)
select prod.id, v.label, v.price, v.old_price, v.sort from prod, (values
  ('Pequeño', 45000, null::integer, 0),
  ('Mediano', 90000, null::integer, 1)
) as v(label, price, old_price, sort);

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Habitación sencilla', 'Cama doble, aire acondicionado, wifi y desayuno.', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'noche', 120000, false, 16
  from public.businesses where slug = 'hotel-rio-atrato'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'hotel-rio-atrato' and x.name = 'Habitación sencilla')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Habitación doble', 'Dos camas, aire acondicionado, wifi y desayuno para dos.', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'noche', 180000, false, 17
  from public.businesses where slug = 'hotel-rio-atrato'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'hotel-rio-atrato' and x.name = 'Habitación doble')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Habitación estándar', 'Cama doble, ventilador y baño privado.', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'noche', 80000, false, 18
  from public.businesses where slug = 'hostal-casa-pacifico'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'hostal-casa-pacifico' and x.name = 'Habitación estándar')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Revisión eléctrica', 'Visita para diagnosticar fallas eléctricas en tu casa o local.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'visita', 50000, true, 19
  from public.businesses where slug = 'electricista-jhon-mosquera'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'electricista-jhon-mosquera' and x.name = 'Revisión eléctrica')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Instalación de tomacorriente', 'Instalación de toma o interruptor, material aparte.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 35000, false, 20
  from public.businesses where slug = 'electricista-jhon-mosquera'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'electricista-jhon-mosquera' and x.name = 'Instalación de tomacorriente')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Reparación de fuga', 'Arreglo de fugas en lavamanos, sanitario o ducha.', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 45000, true, 21
  from public.businesses where slug = 'plomeria-rapida'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'plomeria-rapida' and x.name = 'Reparación de fuga')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Trenzas', 'Trenzas africanas, cosidas o con extensiones.', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 60000, true, 22
  from public.businesses where slug = 'salon-afro-estilo'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'salon-afro-estilo' and x.name = 'Trenzas')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Cepillado', 'Lavado y cepillado.', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 25000, false, 23
  from public.businesses where slug = 'salon-afro-estilo'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'salon-afro-estilo' and x.name = 'Cepillado')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Corte de cabello', 'Corte clásico o degradado.', 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 15000, false, 24
  from public.businesses where slug = 'barberia-el-parche'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'barberia-el-parche' and x.name = 'Corte de cabello')
  returning id
)
select 1 from prod;

with prod as (
  insert into public.products (business_id, name, description, image_url, option_name, unit, base_price, price_from, sort)
  select id, 'Declaración de renta', 'Preparación y presentación de la declaración de renta de persona natural.', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop&auto=format&q=70', 'Presentación', 'trabajo', 150000, true, 25
  from public.businesses where slug = 'contadora-yuliana-palacios'
    and not exists (select 1 from public.products x join public.businesses y on y.id = x.business_id where y.slug = 'contadora-yuliana-palacios' and x.name = 'Declaración de renta')
  returning id
)
select 1 from prod;

commit;
