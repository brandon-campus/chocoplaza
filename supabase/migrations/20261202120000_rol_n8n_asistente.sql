-- =====================================================================
-- Rol de Postgres para el asistente Choco en n8n.
--
-- La lectura pública del catálogo ya existía para anon y authenticated (esquema
-- inicial): categorías todas; negocios solo 'verificado'; productos activos de
-- negocios verificados; variantes activas de productos públicos. No se cambia.
--
-- Este rol entra directo por Postgres (no por la API), así que esas políticas no
-- le aplican: tiene las suyas, con las mismas reglas, y nada más.
--   - SELECT: categories, businesses, products, product_variants
--   - SELECT + INSERT: assistant_conversations, assistant_messages
--   - Sin UPDATE/DELETE y sin acceso a ninguna otra tabla, vista o función.
--
-- La contraseña NO va en este archivo. Se pone aparte, en el SQL Editor:
--   alter role n8n_asistente with password 'UNA-CONTRASEÑA-LARGA';
-- =====================================================================

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'n8n_asistente') then
    create role n8n_asistente with login noinherit nocreatedb nocreaterole noreplication connection limit 10;
  end if;
end $$;

-- Límites para que una consulta del agente no pueda trabar la base.
alter role n8n_asistente set statement_timeout = '15s';
alter role n8n_asistente set idle_in_transaction_session_timeout = '30s';

-- Permisos: solo el esquema public y solo estas seis tablas.
grant usage on schema public to n8n_asistente;

grant select on public.categories, public.businesses, public.products, public.product_variants to n8n_asistente;
grant select, insert on public.assistant_conversations, public.assistant_messages to n8n_asistente;

-- ===== Catálogo (mismas reglas que la lectura pública) =====
drop policy if exists "n8n: categorias" on public.categories;
create policy "n8n: categorias" on public.categories
  for select to n8n_asistente using (true);

drop policy if exists "n8n: negocios verificados" on public.businesses;
create policy "n8n: negocios verificados" on public.businesses
  for select to n8n_asistente using (verification = 'verificado');

drop policy if exists "n8n: productos activos de negocios verificados" on public.products;
create policy "n8n: productos activos de negocios verificados" on public.products
  for select to n8n_asistente using (
    is_active
    and exists (select 1 from public.businesses b where b.id = business_id and b.verification = 'verificado')
  );

drop policy if exists "n8n: variantes activas de productos activos" on public.product_variants;
create policy "n8n: variantes activas de productos activos" on public.product_variants
  for select to n8n_asistente using (
    is_active
    and exists (
      select 1 from public.products p join public.businesses b on b.id = p.business_id
      where p.id = product_id and p.is_active and b.verification = 'verificado'
    )
  );

-- ===== Historial del asistente =====
drop policy if exists "n8n: lee conversaciones" on public.assistant_conversations;
create policy "n8n: lee conversaciones" on public.assistant_conversations
  for select to n8n_asistente using (true);
drop policy if exists "n8n: crea conversaciones" on public.assistant_conversations;
create policy "n8n: crea conversaciones" on public.assistant_conversations
  for insert to n8n_asistente with check (true);

drop policy if exists "n8n: lee mensajes" on public.assistant_messages;
create policy "n8n: lee mensajes" on public.assistant_messages
  for select to n8n_asistente using (true);
drop policy if exists "n8n: crea mensajes" on public.assistant_messages;
create policy "n8n: crea mensajes" on public.assistant_messages
  for insert to n8n_asistente with check (true);
