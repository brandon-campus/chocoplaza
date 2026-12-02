-- Descripciones definitivas de las 4 categorías (las usa también el asistente Choco).
-- Las filas, el flag checkout y la clave foránea businesses.category → categories.slug
-- ya existían desde 20261111120000 / 20261111120100; esto solo actualiza textos.
insert into public.categories (slug, name, description, checkout, sort) values
  ('alimentacion', 'Alimentación', 'Carnicerías, restaurantes, tiendas de barrio y todo lo que se come', true, 1),
  ('comercio', 'Comercio general', 'Ferretería, ropa, calzado, belleza y hogar', true, 2),
  ('hoteleria', 'Hotelería', 'Hoteles, hostales y hospedajes', false, 3),
  ('servicios', 'Servicios profesionales', 'Abogados, contadores, oficios y servicios a domicilio', false, 4)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  checkout = excluded.checkout,
  sort = excluded.sort;
