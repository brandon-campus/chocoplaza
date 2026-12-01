-- =====================================================================
-- Choco Plaza · Esquema inicial (fase 3)
-- Tablas, funciones auxiliares, triggers y Row Level Security por rol.
-- Una cuenta = un rol (documento maestro §5.4).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.user_role as enum ('comprador', 'negocio', 'domiciliario', 'admin');
create type public.business_plan as enum ('basico', 'medio', 'premium');
create type public.verification_status as enum ('pendiente', 'verificado', 'rechazado', 'suspendido');
create type public.order_status as enum (
  'pendiente_pago', 'pagado', 'en_preparacion', 'listo', 'asignado', 'en_camino', 'entregado', 'cancelado', 'reembolsado'
);
create type public.payment_status as enum ('pendiente', 'aprobado', 'rechazado', 'reversado');
create type public.payout_status as enum ('pendiente', 'pagada');
create type public.subscription_status as enum ('prueba', 'activa', 'vencida', 'cancelada');
create type public.subscription_kind as enum ('pro', 'negocio');
create type public.job_status as enum ('activa', 'cerrada');

-- ---------------------------------------------------------------------
-- Utilidades
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Perfiles (uno por usuario de auth)
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  full_name text not null default '',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Funciones de rol. SECURITY DEFINER para no recursar en las políticas RLS.
create or replace function public.my_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
-- Configuración: categorías y planes
-- ---------------------------------------------------------------------
create table public.categories (
  slug text primary key,
  name text not null,
  description text not null default '',
  checkout boolean not null, -- true: carrito y pago en línea · false: solicitud por chat
  sort smallint not null default 0
);

create table public.plans (
  id public.business_plan primary key,
  name text not null,
  product_limit integer, -- null = sin límite
  listing_priority smallint not null, -- menor = aparece primero
  monthly_price_cop integer, -- a confirmar con el cliente
  has_metrics boolean not null default false
);

-- ---------------------------------------------------------------------
-- Negocios
-- ---------------------------------------------------------------------
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique references public.profiles (id) on delete set null,
  slug text not null unique,
  name text not null,
  category text not null references public.categories (slug),
  subcategory text not null default '',
  description text not null default '',
  cover_url text,
  gallery text[] not null default '{}',
  hours text not null default '',
  zone text not null default '',
  address text not null default '',
  phone text not null default '',
  delivery_time text,
  sale_unit text not null default 'Presentación',
  plan public.business_plan not null default 'basico',
  verification public.verification_status not null default 'pendiente',
  is_open boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_category_idx on public.businesses (category);
create trigger businesses_updated_at before update on public.businesses
  for each row execute function public.set_updated_at();

create or replace function public.owns_business(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.businesses where id = p_business_id and owner_id = auth.uid());
$$;

create or replace function public.business_is_public(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.businesses where id = p_business_id and verification = 'verificado');
$$;

-- ---------------------------------------------------------------------
-- Domiciliarios
-- ---------------------------------------------------------------------
create table public.couriers (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  document_id text not null default '',
  vehicle text not null default '',
  plate text,
  verification public.verification_status not null default 'pendiente',
  is_available boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger couriers_updated_at before update on public.couriers
  for each row execute function public.set_updated_at();

create or replace function public.is_verified_courier()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.couriers where profile_id = auth.uid() and verification = 'verificado');
$$;

-- ---------------------------------------------------------------------
-- Catálogo: productos con una opción configurable y variantes de precio cerrado (§5.2, §5.3)
-- ---------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  description text not null default '',
  image_url text,
  option_name text not null default 'Presentación', -- ej.: Presentación, Tipo de corte, Talla
  unit text, -- solo hotelería y servicios: noche, trabajo, visita
  base_price integer check (base_price is null or base_price > 0), -- solo hotelería y servicios
  price_from boolean not null default false, -- "Desde $X"
  is_active boolean not null default true,
  sort smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_business_idx on public.products (business_id);
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  price integer not null check (price > 0),
  old_price integer check (old_price is null or old_price > price),
  is_active boolean not null default true,
  sort smallint not null default 0
);

create index product_variants_product_idx on public.product_variants (product_id);

create or replace function public.owns_product(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.products p
    join public.businesses b on b.id = p.business_id
    where p.id = p_product_id and b.owner_id = auth.uid()
  );
$$;

create or replace function public.product_is_public(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.products p
    join public.businesses b on b.id = p.business_id
    where p.id = p_product_id and p.is_active and b.verification = 'verificado'
  );
$$;

-- ---------------------------------------------------------------------
-- Comprador: direcciones y carrito persistente
-- ---------------------------------------------------------------------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Casa',
  line text not null,
  reference text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index addresses_user_idx on public.addresses (user_id);

create table public.cart_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  qty integer not null check (qty > 0 and qty <= 99),
  added_at timestamptz not null default now(),
  primary key (user_id, variant_id)
);

-- ---------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------
create sequence public.order_code_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('CP-' || nextval('public.order_code_seq')),
  buyer_id uuid not null references public.profiles (id),
  business_id uuid not null references public.businesses (id),
  courier_id uuid references public.profiles (id),
  status public.order_status not null default 'pendiente_pago',
  customer_name text not null default '', -- copia: el negocio y el domiciliario no leen perfiles ajenos
  customer_phone text,
  address jsonb not null, -- copia de la dirección al momento de pagar
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null check (delivery_fee >= 0),
  commission_rate numeric(5, 4) not null,
  commission integer not null check (commission >= 0),
  total integer not null check (total >= 0),
  payment_method text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz
);

create index orders_buyer_idx on public.orders (buyer_id);
create index orders_business_idx on public.orders (business_id);
create index orders_courier_idx on public.orders (courier_id);
create index orders_status_idx on public.orders (status);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null, -- copia: el producto puede cambiar después
  variant_label text not null,
  unit_price integer not null check (unit_price > 0),
  qty integer not null check (qty > 0)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  actor_id uuid references public.profiles (id),
  note text,
  created_at timestamptz not null default now()
);

create index order_events_order_idx on public.order_events (order_id);

-- Quién puede ver un pedido: comprador, negocio, domiciliario asignado, domiciliario
-- verificado si el pedido está ofrecido (listo y sin asignar), o admin.
create or replace function public.can_see_order(p_order_id uuid)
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
        or (o.status = 'listo' and o.courier_id is null and public.is_verified_courier())
        or public.is_admin()
      )
  );
$$;

-- Datos del domiciliario asignado, solo para quien puede ver el pedido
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
  where o.id = p_order_id and public.can_see_order(o.id);
$$;

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null,
  provider_ref text unique,
  status public.payment_status not null default 'pendiente',
  amount integer not null check (amount >= 0),
  method text,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payments_order_idx on public.payments (order_id);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Chat comprador ↔ negocio (siempre atendido por personas)
-- ---------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  buyer_name text not null default '', -- copia para que el negocio vea quién escribe
  business_id uuid not null references public.businesses (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (buyer_id, business_id)
);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id),
  body text not null default '' check (char_length(body) <= 2000),
  image_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

create or replace function public.is_conversation_member(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    left join public.businesses b on b.id = c.business_id
    where c.id = p_conversation_id and (c.buyer_id = auth.uid() or b.owner_id = auth.uid())
  );
$$;

-- ---------------------------------------------------------------------
-- Historias de 24 horas
-- ---------------------------------------------------------------------
create table public.stories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  image_url text not null,
  caption text not null default '' check (char_length(caption) <= 120),
  is_hidden boolean not null default false, -- moderación del admin
  is_featured boolean not null default false, -- destacada por el admin
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create index stories_active_idx on public.stories (expires_at);

create table public.story_views (
  story_id uuid not null references public.stories (id) on delete cascade,
  viewer_id uuid not null references public.profiles (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer_id)
);

-- ---------------------------------------------------------------------
-- Suscripciones (PRO del comprador y plan del negocio)
-- ---------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  kind public.subscription_kind not null,
  user_id uuid references public.profiles (id) on delete cascade,
  business_id uuid references public.businesses (id) on delete cascade,
  plan public.business_plan,
  status public.subscription_status not null default 'prueba',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  check (
    (kind = 'pro' and user_id is not null and business_id is null)
    or (kind = 'negocio' and business_id is not null and user_id is null and plan is not null)
  )
);

create index subscriptions_user_idx on public.subscriptions (user_id);
create index subscriptions_business_idx on public.subscriptions (business_id);

create or replace function public.has_pro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions
    where user_id = auth.uid() and kind = 'pro' and status in ('prueba', 'activa')
      and (current_period_end is null or current_period_end > now())
  );
$$;

-- ---------------------------------------------------------------------
-- Ofertas laborales (visibles solo para PRO)
-- ---------------------------------------------------------------------
create table public.job_posts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  title text not null,
  job_type text not null default 'Tiempo completo',
  pay text not null default '',
  description text not null default '',
  status public.job_status not null default 'activa',
  created_at timestamptz not null default now()
);

create index job_posts_business_idx on public.job_posts (business_id);

-- ---------------------------------------------------------------------
-- Fidelización
-- ---------------------------------------------------------------------
create table public.loyalty_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  points integer not null, -- positivo: acumula · negativo: canje
  reason text not null,
  created_at timestamptz not null default now()
);

create index loyalty_user_idx on public.loyalty_ledger (user_id);

-- ---------------------------------------------------------------------
-- Liquidaciones a negocios
-- ---------------------------------------------------------------------
create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id),
  period_start date not null,
  period_end date not null,
  gross integer not null,
  commission integer not null,
  net integer not null,
  status public.payout_status not null default 'pendiente',
  paid_at timestamptz,
  receipt_url text,
  created_at timestamptz not null default now(),
  unique (business_id, period_start, period_end)
);

create table public.payout_items (
  payout_id uuid not null references public.payouts (id) on delete cascade,
  order_id uuid not null unique references public.orders (id),
  primary key (payout_id, order_id)
);

-- ---------------------------------------------------------------------
-- Asistente Choco (lo escribe la Edge Function con la service role)
-- ---------------------------------------------------------------------
create table public.assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.assistant_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.assistant_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content jsonb not null,
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now()
);

create index assistant_messages_conversation_idx on public.assistant_messages (conversation_id);

-- =====================================================================
-- Triggers de protección: campos que solo puede cambiar el admin.
-- auth.uid() es null en el editor SQL y con la service role: ahí se permite.
-- =====================================================================
create or replace function public.guard_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() and new.role is distinct from old.role then
    raise exception 'No puedes cambiar el rol de una cuenta';
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();

create or replace function public.guard_business()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_admin() then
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

create trigger businesses_guard before insert or update on public.businesses
  for each row execute function public.guard_business();

create or replace function public.guard_courier()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() and new.verification is distinct from old.verification then
    raise exception 'La verificación la hace el equipo de Choco Plaza';
  end if;
  -- Solo un domiciliario verificado puede estar disponible
  if new.verification <> 'verificado' then
    new.is_available := false;
  end if;
  return new;
end;
$$;

create trigger couriers_guard before update on public.couriers
  for each row execute function public.guard_courier();

create or replace function public.guard_story()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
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

create trigger stories_guard before insert or update on public.stories
  for each row execute function public.guard_story();

-- Límite de productos activos según el plan del negocio
create or replace function public.enforce_product_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer;
  v_count integer;
begin
  if not new.is_active then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.is_active then
    return new;
  end if;
  select p.product_limit into v_limit
  from public.businesses b join public.plans p on p.id = b.plan
  where b.id = new.business_id;
  if v_limit is null then
    return new;
  end if;
  select count(*) into v_count from public.products
  where business_id = new.business_id and is_active and id <> new.id;
  if v_count >= v_limit then
    raise exception 'Llegaste al límite de % productos activos de tu plan', v_limit;
  end if;
  return new;
end;
$$;

create trigger products_limit before insert or update of is_active on public.products
  for each row execute function public.enforce_product_limit();

-- =====================================================================
-- Alta de cuentas: crea el perfil (y el negocio o el domiciliario) al registrarse.
-- El rol viene en los metadatos del registro; nunca se puede registrar un admin.
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role public.user_role;
  v_business_name text;
  v_slug text;
begin
  v_role := case v_meta ->> 'role'
    when 'negocio' then 'negocio'::public.user_role
    when 'domiciliario' then 'domiciliario'::public.user_role
    else 'comprador'::public.user_role
  end;

  insert into public.profiles (id, role, full_name, phone)
  values (new.id, v_role, coalesce(v_meta ->> 'full_name', ''), v_meta ->> 'phone');

  if v_role = 'domiciliario' then
    insert into public.couriers (profile_id, document_id, vehicle, plate)
    values (new.id, coalesce(v_meta ->> 'document_id', ''), coalesce(v_meta ->> 'vehicle', ''), v_meta ->> 'plate');
  elsif v_role = 'negocio' then
    v_business_name := coalesce(nullif(trim(v_meta ->> 'business_name'), ''), 'Mi negocio');
    v_slug := trim(both '-' from regexp_replace(
      lower(translate(v_business_name, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun')), '[^a-z0-9]+', '-', 'g'
    )) || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
    insert into public.businesses (owner_id, slug, name, category, subcategory, phone, address, zone)
    values (
      new.id,
      v_slug,
      v_business_name,
      coalesce((select slug from public.categories where slug = v_meta ->> 'category'), 'comercio'),
      coalesce(v_meta ->> 'subcategory', ''),
      coalesce(v_meta ->> 'phone', ''),
      coalesce(v_meta ->> 'address', ''),
      coalesce(v_meta ->> 'zone', '')
    );
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.plans enable row level security;
alter table public.businesses enable row level security;
alter table public.couriers enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.addresses enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.payments enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.stories enable row level security;
alter table public.story_views enable row level security;
alter table public.subscriptions enable row level security;
alter table public.job_posts enable row level security;
alter table public.loyalty_ledger enable row level security;
alter table public.payouts enable row level security;
alter table public.payout_items enable row level security;
alter table public.assistant_conversations enable row level security;
alter table public.assistant_messages enable row level security;

-- Perfiles
create policy "perfil: ver el propio o admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "perfil: editar el propio o admin" on public.profiles
  for update to authenticated using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- Configuración pública
create policy "categorias: lectura pública" on public.categories for select to anon, authenticated using (true);
create policy "planes: lectura pública" on public.plans for select to anon, authenticated using (true);

-- Negocios
create policy "negocios: verificados públicos, el propio o admin" on public.businesses
  for select to anon, authenticated
  using (verification = 'verificado' or owner_id = (select auth.uid()) or public.is_admin());
create policy "negocios: el dueño o admin edita" on public.businesses
  for update to authenticated using (owner_id = (select auth.uid()) or public.is_admin())
  with check (owner_id = (select auth.uid()) or public.is_admin());
create policy "negocios: admin borra" on public.businesses
  for delete to authenticated using (public.is_admin());

-- Domiciliarios
create policy "domiciliario: ver el propio o admin" on public.couriers
  for select to authenticated using (profile_id = (select auth.uid()) or public.is_admin());
create policy "domiciliario: editar el propio o admin" on public.couriers
  for update to authenticated using (profile_id = (select auth.uid()) or public.is_admin())
  with check (profile_id = (select auth.uid()) or public.is_admin());

-- Productos y variantes
create policy "productos: públicos, del dueño o admin" on public.products
  for select to anon, authenticated
  using ((is_active and public.business_is_public(business_id)) or public.owns_business(business_id) or public.is_admin());
create policy "productos: el dueño crea" on public.products
  for insert to authenticated with check (public.owns_business(business_id) or public.is_admin());
create policy "productos: el dueño edita" on public.products
  for update to authenticated using (public.owns_business(business_id) or public.is_admin())
  with check (public.owns_business(business_id) or public.is_admin());
create policy "productos: el dueño borra" on public.products
  for delete to authenticated using (public.owns_business(business_id) or public.is_admin());

create policy "variantes: públicas, del dueño o admin" on public.product_variants
  for select to anon, authenticated
  using ((is_active and public.product_is_public(product_id)) or public.owns_product(product_id) or public.is_admin());
create policy "variantes: el dueño crea" on public.product_variants
  for insert to authenticated with check (public.owns_product(product_id) or public.is_admin());
create policy "variantes: el dueño edita" on public.product_variants
  for update to authenticated using (public.owns_product(product_id) or public.is_admin())
  with check (public.owns_product(product_id) or public.is_admin());
create policy "variantes: el dueño borra" on public.product_variants
  for delete to authenticated using (public.owns_product(product_id) or public.is_admin());

-- Direcciones y carrito: solo el comprador dueño
create policy "direcciones: las propias" on public.addresses
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "direcciones: admin lee" on public.addresses
  for select to authenticated using (public.is_admin());
create policy "carrito: el propio" on public.cart_items
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Pedidos: solo lectura desde el cliente. Se crean y cambian de estado con funciones
-- del servidor (fases 5 y 6), que validan quién puede hacer cada transición.
create policy "pedidos: participantes y admin leen" on public.orders
  for select to authenticated using (public.can_see_order(id));
create policy "items: participantes y admin leen" on public.order_items
  for select to authenticated using (public.can_see_order(order_id));
create policy "eventos: participantes y admin leen" on public.order_events
  for select to authenticated using (public.can_see_order(order_id));
create policy "pagos: comprador del pedido y admin leen" on public.payments
  for select to authenticated
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.buyer_id = (select auth.uid())));

-- Chat
create policy "conversaciones: participantes y admin leen" on public.conversations
  for select to authenticated using (public.is_conversation_member(id) or public.is_admin());
create policy "conversaciones: el comprador inicia" on public.conversations
  for insert to authenticated
  with check (buyer_id = (select auth.uid()) and public.my_role() = 'comprador' and public.business_is_public(business_id));
create policy "conversaciones: participantes actualizan la última actividad" on public.conversations
  for update to authenticated
  using (public.is_conversation_member(id))
  with check (public.is_conversation_member(id));
create policy "mensajes: participantes y admin leen" on public.messages
  for select to authenticated using (public.is_conversation_member(conversation_id) or public.is_admin());
create policy "mensajes: participantes escriben" on public.messages
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_conversation_member(conversation_id));
create policy "mensajes: participantes marcan leído" on public.messages
  for update to authenticated
  using (public.is_conversation_member(conversation_id))
  with check (public.is_conversation_member(conversation_id));

-- Historias
create policy "historias: vigentes públicas, del dueño o admin" on public.stories
  for select to anon, authenticated
  using (
    (expires_at > now() and not is_hidden and public.business_is_public(business_id))
    or public.owns_business(business_id) or public.is_admin()
  );
create policy "historias: el dueño publica" on public.stories
  for insert to authenticated with check (public.owns_business(business_id));
create policy "historias: el dueño o admin edita" on public.stories
  for update to authenticated using (public.owns_business(business_id) or public.is_admin())
  with check (public.owns_business(business_id) or public.is_admin());
create policy "historias: el dueño o admin borra" on public.stories
  for delete to authenticated using (public.owns_business(business_id) or public.is_admin());

create policy "vistas: registrar la propia" on public.story_views
  for insert to authenticated with check (viewer_id = (select auth.uid()));
create policy "vistas: el negocio y admin leen" on public.story_views
  for select to authenticated
  using (
    viewer_id = (select auth.uid()) or public.is_admin()
    or exists (select 1 from public.stories s where s.id = story_id and public.owns_business(s.business_id))
  );

-- Suscripciones: solo lectura desde el cliente
create policy "suscripciones: las propias y admin" on public.subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.owns_business(business_id) or public.is_admin());

-- Ofertas laborales: PRO lee las activas; el negocio administra las suyas
create policy "empleos: PRO lee, el dueño y admin" on public.job_posts
  for select to authenticated
  using ((status = 'activa' and public.has_pro() and public.business_is_public(business_id)) or public.owns_business(business_id) or public.is_admin());
create policy "empleos: el dueño crea" on public.job_posts
  for insert to authenticated with check (public.owns_business(business_id));
create policy "empleos: el dueño edita" on public.job_posts
  for update to authenticated using (public.owns_business(business_id)) with check (public.owns_business(business_id));
create policy "empleos: el dueño o admin borra" on public.job_posts
  for delete to authenticated using (public.owns_business(business_id) or public.is_admin());

-- Puntos: solo lectura
create policy "puntos: los propios y admin" on public.loyalty_ledger
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

-- Liquidaciones: el negocio lee las suyas; el admin las administra
create policy "liquidaciones: el negocio y admin leen" on public.payouts
  for select to authenticated using (public.owns_business(business_id) or public.is_admin());
create policy "liquidaciones: admin actualiza" on public.payouts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "items de liquidación: el negocio y admin leen" on public.payout_items
  for select to authenticated
  using (public.is_admin() or exists (select 1 from public.payouts p where p.id = payout_id and public.owns_business(p.business_id)));

-- Asistente: el usuario lee su historial; el admin lee para medir uso
create policy "asistente: conversaciones propias y admin" on public.assistant_conversations
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "asistente: mensajes propios y admin" on public.assistant_messages
  for select to authenticated
  using (public.is_admin() or exists (select 1 from public.assistant_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));

-- =====================================================================
-- Almacenamiento de fotos
-- media:   públicas. Carpeta = id del negocio (portada, galería, productos, historias).
-- avatars: públicas. Carpeta = id del usuario.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create or replace function public.owns_business_folder(p_folder text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.owns_business(p_folder::uuid);
exception when invalid_text_representation then
  return false;
end;
$$;

create policy "media: el negocio sube a su carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.owns_business_folder((storage.foldername(name))[1]));
create policy "media: el negocio edita su carpeta" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.owns_business_folder((storage.foldername(name))[1]));
create policy "media: el negocio o admin borra" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (public.owns_business_folder((storage.foldername(name))[1]) or public.is_admin()));

create policy "avatars: el usuario sube a su carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: el usuario edita su carpeta" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: el usuario borra su carpeta" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- =====================================================================
-- Permisos de las funciones auxiliares
-- =====================================================================
-- En el chat solo se puede actualizar la última actividad y la marca de leído
revoke update on public.conversations from anon, authenticated;
grant update (last_message_at) on public.conversations to authenticated;
revoke update on public.messages from anon, authenticated;
grant update (read_at) on public.messages to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.enforce_product_limit() from public, anon, authenticated;
