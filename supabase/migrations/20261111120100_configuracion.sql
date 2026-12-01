-- Datos de configuración: las cuatro categorías (§5.7) y los tres planes de negocio (§6.2).
-- Límites y precios de ejemplo, a confirmar con el cliente.

insert into public.categories (slug, name, description, checkout, sort) values
  ('alimentacion', 'Alimentación', 'Carnes, mercado, restaurantes y panaderías', true, 1),
  ('comercio', 'Comercio general', 'Ferreterías, ropa, tiendas y más', true, 2),
  ('hoteleria', 'Hotelería', 'Hoteles y hospedajes en Quibdó', false, 3),
  ('servicios', 'Servicios profesionales', 'Oficios, belleza y asesorías', false, 4)
on conflict (slug) do update
  set name = excluded.name, description = excluded.description, checkout = excluded.checkout, sort = excluded.sort;

insert into public.plans (id, name, product_limit, listing_priority, monthly_price_cop, has_metrics) values
  ('basico', 'Básico', 10, 3, null, false),
  ('medio', 'Medio', 50, 2, null, true),
  ('premium', 'Premium', null, 1, null, true)
on conflict (id) do update
  set name = excluded.name, product_limit = excluded.product_limit, listing_priority = excluded.listing_priority, has_metrics = excluded.has_metrics;
