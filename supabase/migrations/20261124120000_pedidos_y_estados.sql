-- =====================================================================
-- Fases 5 y 6 (sin pasarela todavía): creación de pedidos y flujo de estados.
-- * place_orders: crea un pedido por negocio con precios de la base (nunca del navegador).
--   El pago queda "aprobado" con proveedor 'simulado' hasta conectar la pasarela real.
-- * set_order_status: única forma de cambiar el estado; valida quién puede hacer cada paso.
-- * Tiempo real en la tabla orders (respeta RLS).
-- =====================================================================

create or replace function public.place_orders(p_items jsonb, p_address_id uuid, p_payment_method text)
returns table (o_id uuid, o_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_address public.addresses;
  v_rate numeric(5, 4) := 0.10; -- comisión de ejemplo, a confirmar con el cliente
  v_fee integer := 4000; -- domicilio de ejemplo, a confirmar con el cliente
  v_business_id uuid;
  v_subtotal integer;
  v_order_id uuid;
  v_code text;
begin
  if v_uid is null then
    raise exception 'Inicia sesión para comprar';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if v_profile.role is distinct from 'comprador' then
    raise exception 'Solo las cuentas de comprador pueden hacer pedidos';
  end if;

  select * into v_address from public.addresses where id = p_address_id and user_id = v_uid;
  if not found then
    raise exception 'Elige una dirección de entrega';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío';
  end if;

  -- Todos los productos tienen que existir, estar activos y ser de negocios verificados, abiertos y con carrito
  if exists (
    select 1
    from jsonb_array_elements(p_items) i
    left join public.product_variants v on v.id = (i ->> 'variant_id')::uuid
    left join public.products p on p.id = v.product_id
    left join public.businesses b on b.id = p.business_id
    left join public.categories c on c.slug = b.category
    where v.id is null
       or not v.is_active
       or not p.is_active
       or b.verification <> 'verificado'
       or not b.is_open
       or not c.checkout
       or coalesce((i ->> 'qty')::int, 0) < 1
       or (i ->> 'qty')::int > 99
  ) then
    raise exception 'Algún producto ya no está disponible o el negocio está cerrado. Revisa tu carrito.';
  end if;

  for v_business_id in
    select distinct p.business_id
    from jsonb_array_elements(p_items) i
    join public.product_variants v on v.id = (i ->> 'variant_id')::uuid
    join public.products p on p.id = v.product_id
  loop
    select coalesce(sum(v.price * (i ->> 'qty')::int), 0) into v_subtotal
    from jsonb_array_elements(p_items) i
    join public.product_variants v on v.id = (i ->> 'variant_id')::uuid
    join public.products p on p.id = v.product_id
    where p.business_id = v_business_id;

    insert into public.orders (
      buyer_id, business_id, status, customer_name, customer_phone, address,
      subtotal, delivery_fee, commission_rate, commission, total, payment_method, paid_at
    )
    values (
      v_uid, v_business_id, 'pagado', v_profile.full_name, v_profile.phone,
      jsonb_build_object('label', v_address.label, 'line', v_address.line, 'reference', v_address.reference),
      v_subtotal, v_fee, v_rate, round(v_subtotal * v_rate)::integer, v_subtotal + v_fee, p_payment_method, now()
    )
    returning id, public.orders.code into v_order_id, v_code;

    insert into public.order_items (order_id, product_id, variant_id, product_name, variant_label, unit_price, qty)
    select v_order_id, p.id, v.id, p.name, v.label, v.price, (i ->> 'qty')::int
    from jsonb_array_elements(p_items) i
    join public.product_variants v on v.id = (i ->> 'variant_id')::uuid
    join public.products p on p.id = v.product_id
    where p.business_id = v_business_id;

    insert into public.payments (order_id, provider, status, amount, method)
    values (v_order_id, 'simulado', 'aprobado', v_subtotal + v_fee, p_payment_method);

    insert into public.order_events (order_id, status, actor_id, note)
    values (v_order_id, 'pagado', v_uid, 'Pago simulado (pasarela pendiente)');

    o_id := v_order_id;
    o_code := v_code;
    return next;
  end loop;

  delete from public.cart_items where user_id = v_uid;
end;
$$;

revoke execute on function public.place_orders(jsonb, uuid, text) from public, anon;
grant execute on function public.place_orders(jsonb, uuid, text) to authenticated;

create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_order public.orders;
  v_is_owner boolean;
  v_is_admin boolean := private.is_admin();
begin
  if v_uid is null then
    raise exception 'Inicia sesión';
  end if;

  -- Bloquea la fila: si dos domiciliarios aceptan a la vez, solo uno lo consigue
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Pedido no encontrado';
  end if;

  v_is_owner := exists (select 1 from public.businesses b where b.id = v_order.business_id and b.owner_id = v_uid);

  if p_status = 'en_preparacion' and v_order.status = 'pagado' and (v_is_owner or v_is_admin) then
    null;
  elsif p_status = 'listo' and v_order.status = 'en_preparacion' and (v_is_owner or v_is_admin) then
    null;
  elsif p_status = 'cancelado'
    and ((v_is_owner and v_order.status in ('pagado', 'en_preparacion'))
      or (v_is_admin and v_order.status not in ('entregado', 'cancelado', 'reembolsado'))) then
    null;
  elsif p_status = 'asignado' and v_order.status = 'listo' and v_order.courier_id is null
    and exists (
      select 1 from public.couriers c
      where c.profile_id = v_uid and c.verification = 'verificado' and c.is_available
    ) then
    null;
  elsif p_status = 'en_camino' and v_order.status = 'asignado' and v_order.courier_id = v_uid then
    null;
  elsif p_status = 'entregado' and v_order.status = 'en_camino' and v_order.courier_id = v_uid then
    null;
  else
    raise exception 'Este cambio de estado no está permitido';
  end if;

  update public.orders
  set status = p_status,
      courier_id = case when p_status = 'asignado' then v_uid else courier_id end,
      delivered_at = case when p_status = 'entregado' then now() else delivered_at end
  where id = p_order_id;

  insert into public.order_events (order_id, status, actor_id) values (p_order_id, p_status, v_uid);

  if p_status = 'cancelado' then
    update public.payments set status = 'reversado' where order_id = p_order_id and status = 'aprobado';
  end if;

  if p_status = 'entregado' then
    insert into public.loyalty_ledger (user_id, order_id, points, reason)
    values (v_order.buyer_id, v_order.id, floor(v_order.total / 1000)::integer, 'Compra entregada');
  end if;
end;
$$;

revoke execute on function public.set_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated;

-- Tiempo real: los cambios de pedidos llegan a quien puede verlos según RLS
alter publication supabase_realtime add table public.orders;
