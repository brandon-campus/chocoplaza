-- Estadísticas del panel de administración, calculadas en el servidor sobre todos los pedidos del período.
-- Solo las puede pedir un admin. No cambia ninguna política: lee como security definer y valida el rol adentro.
--
-- Venta = pedido pagado que no se canceló ni se reembolsó.
-- Volumen = suma de subtotales (lo que vendieron los negocios). Comisión = lo que gana Choco Plaza.
-- Envíos = suma de costos de envío (lo que corresponde a los domiciliarios).
-- Tiempos por tramo: salen de order_events, que registra cada cambio de estado (place_orders y set_order_status).
-- Los días se cuentan en hora de Colombia.

create index if not exists orders_created_idx on public.orders (created_at desc);

create or replace function public.admin_stats(
  p_desde timestamptz,
  p_hasta timestamptz,
  p_business_id uuid default null,
  p_courier_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Solo el administrador puede ver las estadísticas';
  end if;
  if p_desde is null or p_hasta is null or p_hasta <= p_desde then
    raise exception 'El período no es válido';
  end if;
  if p_hasta - p_desde > interval '367 days' then
    raise exception 'El período puede ser de hasta un año';
  end if;

  with o as (
    select
      ord.*,
      ord.status not in ('pendiente_pago', 'cancelado', 'reembolsado') as is_sale
    from public.orders ord
    where ord.created_at >= p_desde
      and ord.created_at < p_hasta
      and (p_business_id is null or ord.business_id = p_business_id)
      and (p_courier_id is null or ord.courier_id = p_courier_id)
  ),
  ev as (
    select
      e.order_id,
      min(e.created_at) filter (where e.status = 'pagado') as t_pagado,
      min(e.created_at) filter (where e.status = 'en_preparacion') as t_preparacion,
      min(e.created_at) filter (where e.status = 'listo') as t_listo,
      min(e.created_at) filter (where e.status = 'asignado') as t_asignado,
      min(e.created_at) filter (where e.status = 'en_camino') as t_camino,
      min(e.created_at) filter (where e.status = 'entregado') as t_entregado
    from public.order_events e
    join o on o.id = e.order_id
    group by e.order_id
  ),
  days as (
    select generate_series(
      (p_desde at time zone 'America/Bogota')::date,
      ((p_hasta - interval '1 second') at time zone 'America/Bogota')::date,
      interval '1 day'
    )::date as dia
  ),
  per_day as (
    select
      (created_at at time zone 'America/Bogota')::date as dia,
      count(*) as pedidos,
      sum(subtotal) as volumen,
      sum(commission) as comision
    from o
    where is_sale
    group by 1
  )
  select jsonb_build_object(
    'totales', (
      select jsonb_build_object(
        'pedidos', count(*) filter (where is_sale),
        'volumen', coalesce(sum(subtotal) filter (where is_sale), 0),
        'comision', coalesce(sum(commission) filter (where is_sale), 0),
        'envios', coalesce(sum(delivery_fee) filter (where is_sale), 0),
        'cobrado', coalesce(sum(total) filter (where is_sale), 0),
        'ticket_promedio', coalesce(round(avg(subtotal) filter (where is_sale)), 0),
        'entregados', count(*) filter (where status = 'entregado'),
        'cancelados', count(*) filter (where status in ('cancelado', 'reembolsado')),
        'todos', count(*),
        'compradores', count(distinct buyer_id) filter (where is_sale)
      )
      from o
    ),
    'por_dia', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object(
            'dia', d.dia,
            'pedidos', coalesce(p.pedidos, 0),
            'volumen', coalesce(p.volumen, 0),
            'comision', coalesce(p.comision, 0)
          )
          order by d.dia
        ),
        '[]'::jsonb
      )
      from days d
      left join per_day p on p.dia = d.dia
    ),
    'por_estado', (
      select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb)
      from (select status::text as status, count(*) as n from o group by status) s
    ),
    -- Minutos promedio de cada tramo, solo con los pedidos que pasaron por los dos estados
    'tiempos', (
      select jsonb_build_object(
        'aceptar', round((extract(epoch from avg(t_preparacion - t_pagado)) / 60)::numeric, 1),
        'preparar', round((extract(epoch from avg(t_listo - t_preparacion)) / 60)::numeric, 1),
        'asignar', round((extract(epoch from avg(t_asignado - t_listo)) / 60)::numeric, 1),
        'recoger', round((extract(epoch from avg(t_camino - t_asignado)) / 60)::numeric, 1),
        'entregar', round((extract(epoch from avg(t_entregado - t_camino)) / 60)::numeric, 1),
        'total', round((extract(epoch from avg(t_entregado - t_pagado)) / 60)::numeric, 1),
        'muestras', count(t_entregado)
      )
      from ev
    ),
    'negocios', (
      select coalesce(jsonb_agg(x order by x.volumen desc), '[]'::jsonb)
      from (
        select
          b.id, b.name, b.category, b.zone,
          count(*) as pedidos,
          sum(o.subtotal) as volumen,
          sum(o.commission) as comision
        from o
        join public.businesses b on b.id = o.business_id
        where o.is_sale
        group by b.id
        order by volumen desc
        limit 10
      ) x
    ),
    'categorias', (
      select coalesce(jsonb_agg(x order by x.volumen desc), '[]'::jsonb)
      from (
        select
          c.slug, c.name,
          count(*) as pedidos,
          sum(o.subtotal) as volumen,
          sum(o.commission) as comision
        from o
        join public.businesses b on b.id = o.business_id
        join public.categories c on c.slug = b.category
        where o.is_sale
        group by c.slug, c.name
      ) x
    ),
    -- La dirección del pedido no guarda barrio: se agrupa por la zona del negocio
    'zonas', (
      select coalesce(jsonb_agg(x order by x.pedidos desc), '[]'::jsonb)
      from (
        select
          coalesce(nullif(trim(b.zone), ''), 'Sin zona') as zona,
          count(*) as pedidos,
          sum(o.subtotal) as volumen
        from o
        join public.businesses b on b.id = o.business_id
        where o.is_sale
        group by 1
        order by pedidos desc
        limit 10
      ) x
    ),
    'domiciliarios', (
      select coalesce(jsonb_agg(x order by x.entregas desc), '[]'::jsonb)
      from (
        select
          o.courier_id as id,
          coalesce(nullif(p.full_name, ''), 'Sin nombre') as name,
          count(*) as entregas,
          sum(o.delivery_fee) as envios,
          round((extract(epoch from avg(ev.t_entregado - ev.t_asignado)) / 60)::numeric, 1) as minutos
        from o
        join public.profiles p on p.id = o.courier_id
        left join ev on ev.order_id = o.id
        where o.status = 'entregado'
        group by o.courier_id, p.full_name
        order by entregas desc
        limit 10
      ) x
    ),
    -- Estado actual (no depende del período)
    'ahora', (
      select jsonb_build_object(
        'sin_domiciliario', count(*) filter (where ord.status = 'listo' and ord.courier_id is null),
        'en_curso', count(*) filter (where ord.status in ('pagado', 'en_preparacion', 'listo', 'asignado', 'en_camino')),
        'por_aceptar', count(*) filter (where ord.status = 'pagado')
      )
      from public.orders ord
      where (p_business_id is null or ord.business_id = p_business_id)
        and (p_courier_id is null or ord.courier_id = p_courier_id)
    ),
    'liquidaciones', (
      select jsonb_build_object(
        'pendientes', count(*) filter (where pay.status = 'pendiente'),
        'pendiente_monto', coalesce(sum(pay.net) filter (where pay.status = 'pendiente'), 0),
        'pagadas_periodo', count(*) filter (where pay.status = 'pagada' and pay.paid_at >= p_desde and pay.paid_at < p_hasta),
        'pagado_monto_periodo', coalesce(sum(pay.net) filter (where pay.status = 'pagada' and pay.paid_at >= p_desde and pay.paid_at < p_hasta), 0)
      )
      from public.payouts pay
      where p_business_id is null or pay.business_id = p_business_id
    )
  )
  into v_result;

  return v_result;
end;
$$;

revoke execute on function public.admin_stats(timestamptz, timestamptz, uuid, uuid) from public, anon;
grant execute on function public.admin_stats(timestamptz, timestamptz, uuid, uuid) to authenticated;
