# Base de datos de Choco Plaza (Supabase)

## 1. Aplicar el esquema

En el panel de Supabase → **SQL Editor**, ejecuta en este orden:

1. `migrations/20261111120000_esquema_inicial.sql`: tablas, permisos por rol (RLS), triggers y buckets de fotos.
2. `migrations/20261111120100_configuracion.sql`: las 4 categorías y los 3 planes.
3. `seed.sql` (solo para demos): 14 negocios y 25 productos de ejemplo. No lo cargues en la base de pruebas reales ni en producción.
4. `migrations/20261111140000_funciones_privadas_e_indices.sql`: correcciones de los avisos de Supabase. Mueve las funciones auxiliares de RLS al esquema `private`, agrega índices y unifica las políticas de direcciones.
5. `migrations/20261124120000_pedidos_y_estados.sql`: creación de pedidos (`place_orders`, con pago simulado hasta conectar la pasarela), flujo de estados (`set_order_status`) y tiempo real en `orders`.
6. `migrations/20261201120000_chat.sql`: chat comprador ↔ negocio. El nombre del comprador, la fecha y la última actividad las pone el servidor, y activa el tiempo real en `messages`.

Con el CLI de Supabase es lo mismo: `supabase link --project-ref bvhenwmvqkfzlhhewnld`, `supabase db push` y luego `psql` con `seed.sql`.

## 2. Configurar Auth

En **Authentication → URL Configuration**:

- **Site URL:** la URL donde se publique la app (por ahora `http://localhost:5173`).
- **Redirect URLs:** agrega `http://localhost:5173/ingresar` y, cuando exista, la URL de producción con `/ingresar`.

Opcional: en **Authentication → Email Templates**, traduce los correos al español.

## 3. Crear el administrador

Nadie puede registrarse como admin desde la app. Regístrate como comprador con el correo del admin, confirma el correo y ejecuta:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'CORREO-DEL-ADMIN');
```

## 4. Verificar negocios y domiciliarios (hasta tener el panel de admin conectado)

```sql
update public.businesses set verification = 'verificado' where name = 'NOMBRE DEL NEGOCIO';
update public.couriers set verification = 'verificado'
where profile_id = (select id from auth.users where email = 'CORREO');
```

## 5. Probar los permisos

- **Con las cuentas del proyecto (recomendado):** pega [`tests/permisos.sql`](tests/permisos.sql) en el SQL Editor y ejecútalo. Se hace pasar por cada cuenta, prueba 34 permisos y deshace todo al final; cada línea del resultado dice OK o FALLA.
- **Con contraseñas de prueba:** con cuatro cuentas confirmadas (comprador, negocio verificado, domiciliario y admin) en un archivo `.env.test`:

```
node --env-file=.env.local --env-file=.env.test scripts/verificar-rls.mjs
```

## Migraciones nuevas y tipos

El historial de migraciones de Supabase está alineado con `migrations/` (1 dic 2026). Para una migración nueva:

1. Crea el archivo `migrations/AAAAMMDDHHMMSS_nombre.sql`.
2. Aplícalo con `supabase db push` (o con el conector de Supabase usando la misma versión que el nombre del archivo).
3. Regenera los tipos: `npx supabase gen types typescript --project-id bvhenwmvqkfzlhhewnld --schema public > src/lib/database.types.ts`.
4. Corre `tests/permisos.sql`.

## 6. Pasar la app a modo real

En `.env.local`, cambia `VITE_DEMO_MODE=false`. Cada área pasa a pedir su cuenta y su rol.

## Decisiones del esquema

- **Una cuenta, un rol.** El rol se elige al registrarse y un trigger impide cambiarlo, salvo el admin.
- **Campos que solo cambia el admin:** plan, verificación, categoría y unidad de venta del negocio; verificación del domiciliario; moderación de historias.
- **Pedidos de solo lectura desde la app.** Se crean y cambian de estado con funciones del servidor (fases 5 y 6), que validan quién puede hacer cada paso.
- **Copias en el pedido:** nombre y teléfono del cliente, dirección y productos se copian al pagar. Así el negocio y el domiciliario no leen perfiles ajenos, y el historial no cambia si se edita el catálogo.
- **Opciones de producto:** una opción configurable por producto (`option_name`) con variantes de precio cerrado. Cubre presentación, corte o talla sin tablas extra.
- **Límite de productos por plan:** se valida en la base (trigger), no solo en la pantalla.
