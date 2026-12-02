-- =====================================================================
-- Prueba de permisos (RLS) de Choco Plaza con las cuentas reales del proyecto.
-- Uso: pegar en Supabase → SQL Editor y ejecutar. No cambia nada: al final lanza
-- un error a propósito con el resultado, y así se deshace todo lo que intentó.
-- Cada línea dice OK o FALLA. Correrla después de cada migración.
--
-- Necesita: 1 comprador, 1 admin, un negocio verificado con al menos un pedido,
-- otro negocio cualquiera, y los domiciliarios del proyecto.
-- La prueba como visitante anónimo está en scripts/verificar-rls.mjs (parte anónima).
-- =====================================================================
do $$
declare
  r text := ''; n int; ok boolean;
  v_buyer uuid := (select id from public.profiles where role='comprador' limit 1);
  v_admin uuid := (select id from public.profiles where role='admin' limit 1);
  v_total_profiles int := (select count(*) from public.profiles);
  v_total_biz int := (select count(*) from public.businesses);
  v_total_orders int := (select count(*) from public.orders);
  v_cour1 uuid; v_cour2 uuid; v_own uuid; v_biz uuid; v_other_biz uuid; v_other_own uuid; v_order uuid; v_order_cour uuid;
begin
  select owner_id, id into v_own, v_biz from public.businesses
   where verification='verificado' and owner_id is not null and exists (select 1 from public.orders o where o.business_id=businesses.id) limit 1;
  select id, owner_id into v_other_biz, v_other_own from public.businesses where id <> v_biz and owner_id is not null limit 1;
  select id, courier_id into v_order, v_order_cour from public.orders where business_id = v_biz limit 1;
  select profile_id into v_cour1 from public.couriers where profile_id = v_order_cour;
  select profile_id into v_cour2 from public.couriers where profile_id <> coalesce(v_order_cour, '00000000-0000-0000-0000-000000000000'::uuid) limit 1;

  execute 'set local role authenticated';

  -- ===== COMPRADOR =====
  perform set_config('request.jwt.claims', json_build_object('sub', v_buyer,'role','authenticated')::text, true);
  select count(*) into n from public.profiles; r := r || case when n=1 then 'OK' else 'FALLA' end || '  comprador solo ve su perfil'||E'\n';
  begin update public.profiles set role='admin' where id=v_buyer; r := r || 'FALLA  comprador se volvio admin'||E'\n';
  exception when others then r := r || 'OK  comprador no puede volverse admin'||E'\n'; end;
  select count(*) into n from public.job_posts; r := r || case when n=0 then 'OK' else 'FALLA' end || '  comprador sin PRO no ve empleos'||E'\n';
  begin insert into public.subscriptions(kind,user_id,status) values ('pro',v_buyer,'activa'); r := r || 'FALLA  comprador se dio PRO'||E'\n';
  exception when others then r := r || 'OK  comprador no se puede dar PRO'||E'\n'; end;
  begin insert into public.loyalty_ledger(user_id,points,reason) values (v_buyer,99999,'x'); r := r || 'FALLA  comprador se sumo puntos'||E'\n';
  exception when others then r := r || 'OK  comprador no se puede sumar puntos'||E'\n'; end;
  begin insert into public.products(business_id,name) values (v_biz,'x'); r := r || 'FALLA  comprador creo producto'||E'\n';
  exception when others then r := r || 'OK  comprador no crea productos'||E'\n'; end;
  begin insert into public.orders(buyer_id,business_id,address,subtotal,delivery_fee,commission_rate,commission,total,status)
        values (v_buyer,v_biz,'{}',1,0,0,0,1,'pagado'); r := r || 'FALLA  comprador creo pedido pagado directo'||E'\n';
  exception when others then r := r || 'OK  comprador no crea pedidos sin pasar por el servidor'||E'\n'; end;
  begin update public.orders set status='entregado', total=0 where buyer_id=v_buyer; get diagnostics n = row_count;
    r := r || case when n=0 then 'OK' else 'FALLA' end || '  comprador no edita sus pedidos directo'||E'\n';
  exception when others then r := r || 'OK  comprador no edita sus pedidos directo'||E'\n'; end;
  begin update public.payments set status='aprobado'; get diagnostics n = row_count;
    r := r || case when n=0 then 'OK' else 'FALLA' end || '  comprador no edita pagos'||E'\n';
  exception when others then r := r || 'OK  comprador no edita pagos'||E'\n'; end;
  begin perform public.set_order_status(v_order,'cancelado'); r := r || 'FALLA  comprador cambio estado de pedido'||E'\n';
  exception when others then r := r || 'OK  comprador no cambia el estado de pedidos'||E'\n'; end;
  select count(*) into n from public.orders where buyer_id<>v_buyer; r := r || case when n=0 then 'OK' else 'FALLA' end || '  comprador no ve pedidos ajenos'||E'\n';
  select count(*) into n from public.couriers; r := r || case when n=0 then 'OK' else 'FALLA' end || '  comprador no ve datos de domiciliarios'||E'\n';

  -- ===== NEGOCIO VERIFICADO =====
  perform set_config('request.jwt.claims', json_build_object('sub', v_own,'role','authenticated')::text, true);
  select count(*) into n from public.profiles; r := r || case when n=1 then 'OK' else 'FALLA' end || '  negocio solo ve su perfil'||E'\n';
  begin update public.businesses set plan='premium' where id=v_biz; r := r || 'FALLA  negocio se subio de plan'||E'\n';
  exception when others then r := r || 'OK  negocio no se sube de plan solo'||E'\n'; end;
  begin update public.businesses set verification='verificado' where id=v_other_biz; get diagnostics n = row_count;
    r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no verifica a otro negocio'||E'\n';
  exception when others then r := r || 'OK  negocio no verifica a otro negocio'||E'\n'; end;
  update public.businesses set description = description where id=v_biz; get diagnostics n = row_count;
  r := r || case when n=1 then 'OK' else 'FALLA' end || '  negocio edita su descripcion'||E'\n';
  update public.businesses set description='hack' where id<>v_biz; get diagnostics n = row_count;
  r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no edita negocios ajenos'||E'\n';
  update public.products set name='hack' where business_id<>v_biz; get diagnostics n = row_count;
  r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no edita productos ajenos'||E'\n';
  select count(*) into n from public.orders where business_id<>v_biz; r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no ve pedidos de otros negocios'||E'\n';
  select count(*) into n from public.addresses; r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no ve direcciones de clientes'||E'\n';
  select count(*) into n from public.payments; r := r || case when n=0 then 'OK' else 'FALLA' end || '  negocio no ve pagos'||E'\n';
  begin insert into public.payouts(business_id,period_start,period_end,gross,commission,net) values (v_biz,'2026-01-01','2026-01-07',1,0,1);
    r := r || 'FALLA  negocio creo liquidacion'||E'\n';
  exception when others then r := r || 'OK  negocio no se crea liquidaciones'||E'\n'; end;
  ok := private.owns_business_folder(v_other_biz::text); r := r || case when not ok then 'OK' else 'FALLA' end || '  negocio no sube fotos a la carpeta de otro'||E'\n';

  -- ===== OTRO NEGOCIO =====
  perform set_config('request.jwt.claims', json_build_object('sub', v_other_own,'role','authenticated')::text, true);
  select count(*) into n from public.orders where business_id=v_biz; r := r || case when n=0 then 'OK' else 'FALLA' end || '  otro negocio no ve esos pedidos'||E'\n';
  begin perform public.set_order_status(v_order,'cancelado'); r := r || 'FALLA  otro negocio cancelo pedido ajeno'||E'\n';
  exception when others then r := r || 'OK  otro negocio no cambia pedidos ajenos'||E'\n'; end;

  -- ===== DOMICILIARIOS =====
  perform set_config('request.jwt.claims', json_build_object('sub', v_cour2,'role','authenticated')::text, true);
  begin update public.couriers set verification='pendiente' where profile_id=v_cour2; r := r || 'FALLA  domiciliario cambio su verificacion'||E'\n';
  exception when others then r := r || 'OK  domiciliario no cambia su verificacion'||E'\n'; end;
  select count(*) into n from public.orders where not (courier_id=v_cour2 or (status='listo' and courier_id is null));
  r := r || case when n=0 then 'OK' else 'FALLA' end || '  domiciliario solo ve pedidos ofrecidos o suyos'||E'\n';
  begin perform public.set_order_status(v_order,'en_camino'); r := r || 'FALLA  domiciliario movio pedido ajeno'||E'\n';
  exception when others then r := r || 'OK  domiciliario no mueve pedidos de otro'||E'\n'; end;
  select count(*) into n from public.couriers; r := r || case when n=1 then 'OK' else 'FALLA' end || '  domiciliario solo ve sus datos'||E'\n';
  if v_cour1 is not null then
    perform set_config('request.jwt.claims', json_build_object('sub', v_cour1,'role','authenticated')::text, true);
    select count(*) into n from public.orders where id=v_order; r := r || case when n=1 then 'OK' else 'FALLA' end || '  domiciliario ve el pedido que entrego'||E'\n';
  end if;

  -- ===== ADMIN =====
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin,'role','authenticated')::text, true);
  select count(*) into n from public.profiles; r := r || case when n=v_total_profiles then 'OK' else 'FALLA' end || '  admin ve todos los perfiles'||E'\n';
  select count(*) into n from public.businesses; r := r || case when n=v_total_biz then 'OK' else 'FALLA' end || '  admin ve todos los negocios'||E'\n';
  select count(*) into n from public.orders; r := r || case when n=v_total_orders then 'OK' else 'FALLA' end || '  admin ve todos los pedidos'||E'\n';
  update public.businesses set plan=plan where id=v_biz; get diagnostics n = row_count;
  r := r || case when n=1 then 'OK' else 'FALLA' end || '  admin puede cambiar el plan'||E'\n';

  raise exception 'RESULTADO (se deshace todo):%', E'\n' || r;
end $$;
