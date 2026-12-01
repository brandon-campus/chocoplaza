-- =====================================================================
-- Correcciones de los avisos de seguridad y rendimiento de Supabase:
-- 1. Las funciones auxiliares de RLS pasan al esquema "private" (no expuesto por la API).
--    Las políticas siguen funcionando porque referencian las funciones por su OID.
-- 2. order_courier queda en public (la usa la app) pero solo para usuarios con sesión.
-- 3. Índices para claves foráneas sin índice.
-- 4. Una sola política de lectura en addresses.
-- =====================================================================

create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

alter function public.my_role() set schema private;
alter function public.is_admin() set schema private;
alter function public.owns_business(uuid) set schema private;
alter function public.business_is_public(uuid) set schema private;
alter function public.is_verified_courier() set schema private;
alter function public.owns_product(uuid) set schema private;
alter function public.product_is_public(uuid) set schema private;
alter function public.can_see_order(uuid) set schema private;
alter function public.is_conversation_member(uuid) set schema private;
alter function public.has_pro() set schema private;
alter function public.owns_business_folder(text) set schema private;

-- Funciones cuyo cuerpo llamaba a otras por su nombre en public: se recrean.
create or replace function private.can_see_order(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.id = p_order_id
      and (
        o.buyer_id = auth.uid()
        or o.courier_id = auth.uid()
        or exists (select 1 from public.businesses b where b.id = o.business_id and b.owner_id = auth.uid())
        or (o.status = 'listo' and o.courier_id is null and private.is_verified_courier())
        or private.is_admin()
      )
  );
$$;

create or replace function private.owns_business_folder(p_folder text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return private.owns_business(p_folder::uuid);
exception when invalid_text_representation then
  return false;
end;
$$;

create or replace function public.order_courier(p_order_id uuid)
returns table (full_name text, phone text, vehicle text, plate text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.full_name, p.phone, c.vehicle, c.plate
  from public.orders o
  join public.profiles p on p.id = o.courier_id
  join public.couriers c on c.profile_id = o.courier_id
  where o.id = p_order_id and private.can_see_order(o.id);
$$;

revoke execute on function public.order_courier(uuid) from public, anon;
grant execute on function public.order_courier(uuid) to authenticated;

create or replace function public.guard_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() and new.role is distinct from old.role then
    raise exception 'No puedes cambiar el rol de una cuenta';
  end if;
  return new;
end;
$$;

create or replace function public.guard_business()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or private.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid();
    new.plan := 'basico';
    new.verification := 'pendiente';
  elsif new.plan is distinct from old.plan
     or new.verification is distinct from old.verification
     or new.owner_id is distinct from old.owner_id
     or new.category is distinct from old.category
     or new.sale_unit is distinct from old.sale_unit
     or new.slug is distinct from old.slug then
    raise exception 'Plan, verificación, categoría y unidad de venta los cambia el equipo de Choco Plaza';
  end if;
  return new;
end;
$$;

create or replace function public.guard_courier()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() and new.verification is distinct from old.verification then
    raise exception 'La verificación la hace el equipo de Choco Plaza';
  end if;
  if new.verification <> 'verificado' then
    new.is_available := false;
  end if;
  return new;
end;
$$;

create or replace function public.guard_story()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not private.is_admin() then
    if tg_op = 'INSERT' then
      new.is_hidden := false;
      new.is_featured := false;
      new.created_at := now();
      new.expires_at := now() + interval '24 hours';
    elsif new.is_hidden is distinct from old.is_hidden
       or new.is_featured is distinct from old.is_featured
       or new.expires_at is distinct from old.expires_at then
      raise exception 'Solo el equipo de Choco Plaza puede moderar historias';
    end if;
  end if;
  return new;
end;
$$;

-- Las funciones de public que quedan no deben poder llamarse por la API
revoke execute on function public.guard_profile() from public, anon, authenticated;
revoke execute on function public.guard_business() from public, anon, authenticated;
revoke execute on function public.guard_courier() from public, anon, authenticated;
revoke execute on function public.guard_story() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- Direcciones: una política por acción (evita dos políticas de lectura)
drop policy "direcciones: las propias" on public.addresses;
drop policy "direcciones: admin lee" on public.addresses;
create policy "direcciones: leer las propias o admin" on public.addresses
  for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy "direcciones: crear las propias" on public.addresses
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "direcciones: editar las propias" on public.addresses
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "direcciones: borrar las propias" on public.addresses
  for delete to authenticated using (user_id = (select auth.uid()));

-- Índices de claves foráneas
create index if not exists assistant_conversations_user_idx on public.assistant_conversations (user_id);
create index if not exists cart_items_variant_idx on public.cart_items (variant_id);
create index if not exists conversations_business_idx on public.conversations (business_id);
create index if not exists conversations_order_idx on public.conversations (order_id);
create index if not exists loyalty_ledger_order_idx on public.loyalty_ledger (order_id);
create index if not exists messages_sender_idx on public.messages (sender_id);
create index if not exists order_events_actor_idx on public.order_events (actor_id);
create index if not exists order_items_product_idx on public.order_items (product_id);
create index if not exists order_items_variant_idx on public.order_items (variant_id);
create index if not exists stories_business_idx on public.stories (business_id);
create index if not exists story_views_viewer_idx on public.story_views (viewer_id);
