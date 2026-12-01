# Choco Plaza — Plan de Implementación

> Versión: 1.0
> Fecha: 11 de noviembre de 2026
> Base: Documento Maestro v3.0 (cuando este plan y el documento maestro difieran, manda el documento maestro)
> Punto de partida: prototipo visual del home del comprador (React + Vite, una sola pantalla, sin backend)

---

## 0. Resumen

| Fase | Qué se entrega | Duración estimada |
|---|---|---|
| 1 | Prototipo del comprador alineado con el documento maestro | 1 semana |
| 2 | Prototipos de proveedor, domiciliario y administrador | 1,5 semanas |
| 3 | Fundaciones técnicas: stack, base de datos, cuentas por rol, deploy | 2 semanas |
| 4 | Catálogo, perfiles de negocio y buscador | 2 semanas |
| 5 | Carrito, checkout y pasarela de pago | 2,5 semanas |
| 6 | Flujo del pedido y domiciliarios | 2 semanas |
| 7 | Chat interno | 1 semana |
| 8 | Asistente Choco | 1,5 semanas |
| 9 | Planes, PRO, puntos y ofertas laborales | 1,5 semanas |
| 10 | Historias de 24 horas | 1 semana |
| 11 | Panel de administración, recaudo y liquidación | 2 semanas |
| 12 | Pruebas, piloto y entrega | 2 semanas |
| | **Total** | **≈ 20 semanas de un desarrollador** |

Las fases 4 a 11 se pueden reordenar según lo que el cliente necesite mostrar primero, pero **5 depende de 4, 6 depende de 5 y 11 depende de 5 y 6**.

---

## 1. Decisiones técnicas (cierra la etapa 6 del roadmap)

### Stack recomendado

| Capa | Elección | Por qué |
|---|---|---|
| Frontend | **React + Vite** (se conserva el del prototipo), **TypeScript**, React Router | Se reaprovecha el prototipo. TypeScript evita errores en un modelo de datos con muchos estados (pedidos, pagos, liquidaciones) |
| Estilos | CSS con variables (los tokens actuales), unificados en un solo archivo | Ya está hecho así; no vale la pena reescribir a otra librería |
| Backend | **Supabase**: Postgres, Auth, Storage, Realtime, Edge Functions, pg_cron | Un solo proveedor resuelve base de datos, cuentas, fotos, chat en tiempo real y tareas programadas. Sin servidor propio que mantener |
| Seguridad de datos | Row Level Security (RLS) en todas las tablas | Con cuentas separadas por rol, RLS es lo que garantiza que un negocio solo vea sus pedidos |
| Pagos | Pasarela colombiana a elegir en la fase 5 (ver §5) | Depende de la cuenta comercial del cliente |
| Asistente | API de Claude desde una Edge Function (ver §8) | La clave de la API nunca llega al navegador |
| Hosting frontend | Vercel o Netlify | Deploy automático por rama, previews para mostrarle al cliente |
| App instalable | **PWA** (manifest + service worker) | Se instala desde el navegador, permite notificaciones push y evita la app nativa (fuera de alcance) |
| Control de versiones | Git + GitHub | Hoy el proyecto no está en git; se inicializa al comienzo de la fase 1 |

### Una sola aplicación, cuatro áreas

Una sola app con rutas por rol y carga diferida, en vez de cuatro apps:

```
/                 comprador (público + cuenta)
/proveedor/*      panel del proveedor (/negocio/:id es el perfil público del negocio)
/domiciliario/*   app del domiciliario
/admin/*          panel de administración (solo escritorio)
```

Cada área tiene su propio layout y un guard que verifica el rol de la cuenta (regla 5.4: una cuenta, un rol).

### Condiciones de la región que afectan el desarrollo

- **Conexión lenta o inestable:** imágenes redimensionadas y en WebP desde Storage, carga diferida, estados de "sin conexión" claros, bundle inicial chico.
- **Baja familiaridad digital:** textos simples, botones de 44 px mínimo, pocos pasos por flujo, confirmaciones explícitas.
- **Notificaciones push en iPhone:** solo funcionan si el usuario instaló la PWA. Toda notificación importante tiene que verse también dentro de la app.

---

## 2. Modelo de datos (borrador)

| Tabla | Para qué |
|---|---|
| `profiles` | Datos de cada cuenta y su rol: `comprador`, `negocio`, `domiciliario`, `admin` |
| `addresses` | Direcciones de entrega del comprador |
| `businesses` | Negocio: categoría (una de las 4), subcategoría, fotos, horarios, zona, unidad de venta, plan, verificado, activo |
| `products` | Producto o servicio del negocio: nombre, descripción, fotos, activo |
| `product_options` | Opciones definidas por el negocio (ej. "Tipo de corte", "Talla") |
| `product_variants` | Cada combinación vendible **con su precio cerrado** (regla 5.3) |
| `carts`, `cart_items` | Carrito persistente por usuario |
| `orders`, `order_items` | Pedido, con montos congelados al momento de pagar (subtotal, envío, comisión) |
| `order_events` | Historial de estados para la línea de tiempo visible a los tres roles |
| `payments` | Intentos de pago y respuesta de la pasarela |
| `couriers` | Datos del domiciliario, documento, vehículo, disponible / no disponible |
| `conversations`, `messages` | Chat comprador ↔ negocio |
| `stories`, `story_views` | Historias con `expires_at` y contador de vistas |
| `job_posts` | Ofertas laborales |
| `loyalty_ledger` | Movimientos de puntos (suma por compra, resta por canje) |
| `plans` | Configuración de planes: límite de productos, prioridad en listados, métricas, precio |
| `subscriptions` | Suscripción vigente de negocios y de usuarios PRO |
| `payouts`, `payout_items` | Liquidaciones al negocio y qué pedidos incluye cada una |
| `assistant_conversations`, `assistant_messages` | Historial del asistente Choco |

### Estados del pedido

```
pendiente_pago → pagado → en_preparacion → listo → asignado → en_camino → entregado
                    ↘ cancelado → reembolsado
```

Los cambios de estado se hacen solo con funciones del servidor que validan quién puede hacer qué transición. Cada cambio escribe en `order_events`.

---

## 3. Fases

### Fase 1 — Alinear el prototipo del comprador (1 semana)

Corregir el home actual para que respete el documento maestro antes de que el cliente lo navegue.

- [ ] Inicializar git y subir el repo a GitHub
- [ ] Reemplazar las categorías actuales (Market, Food, Travel, Vuelos) por las 4: Alimentación, Comercio general, Hotelería, Servicios profesionales
- [ ] Cambiar las historias de temas culturales o turísticos por **historias de negocios** (carnicería, restaurante, ferretería, salón de belleza…)
- [ ] Quitar "El Pulso del Territorio", el widget "Resumen del día" y todo indicador de la plataforma (regla 5.6). La credibilidad se construye mostrando negocios reales
- [ ] Quitar todo lo que esté fuera de alcance: vuelos, movilidad, instituciones, rutas fluviales
- [ ] Mantener el **asistente Choco**, con el nombre y el comportamiento definidos en §8
- [ ] Rediseñar en mobile-first: navegación inferior en celular, barra lateral solo en escritorio
- [ ] Agregar las pantallas que faltan del recorrido del comprador, con datos de ejemplo: categoría, perfil del negocio, producto, carrito, checkout, confirmación, mis pedidos, chat, ofertas laborales, mi cuenta
- [ ] Unificar los colores de [DESIGN.md](DESIGN.md) con los del documento maestro (§9) en un solo archivo de tokens
- [ ] Publicar el prototipo en una URL para que el cliente lo navegue

**Listo cuando:** el cliente puede recorrer el flujo completo de compra en el celular sin ver nada que contradiga el documento maestro.

### Fase 2 — Prototipos de los otros tres roles (1,5 semanas)

Mismo enfoque: pantallas navegables con datos de ejemplo, sin backend.

- [ ] Proveedor (mobile y escritorio): resumen, pedidos, mi catálogo con unidad y opciones, mi negocio, historias, chat, ofertas laborales, pagos, mi plan, configuración
- [ ] Domiciliario (solo mobile): inicio con disponible / no disponible, detalle del pedido, entrega en curso, historial
- [ ] Administrador (solo escritorio): resumen, negocios, usuarios y domiciliarios, pedidos, pagos y conciliación, contenido
- [ ] Revisión con el cliente y lista de cambios cerrada

**Listo cuando:** el cliente aprueba por escrito las cuatro experiencias. A partir de acá, los cambios de pantallas son cambios de alcance.

### Fase 3 — Fundaciones técnicas (2 semanas)

- [ ] Migrar el proyecto a TypeScript y organizar carpetas por área (`comprador`, `negocio`, `domiciliario`, `admin`, `shared`)
- [ ] Crear el proyecto de Supabase (desarrollo y producción separados)
- [ ] Migraciones SQL versionadas en el repo para todas las tablas de §2
- [ ] Políticas RLS por rol en cada tabla, con pruebas
- [ ] Registro e inicio de sesión (teléfono o correo + contraseña; a confirmar con el cliente) con rol asignado al crear la cuenta
- [ ] Alta de negocios y domiciliarios: se registran y quedan **pendientes de verificación** hasta que el admin los aprueba
- [ ] Router con layouts y guards por rol
- [ ] Componentes base: botones, campos, tarjetas, modales, navegación, estados vacíos y de carga
- [ ] Storage para fotos con redimensionado
- [ ] PWA: manifest, ícono, service worker
- [ ] Deploy automático: `main` → producción, ramas → preview
- [ ] Datos de prueba (seed) con negocios de las 4 categorías

**Listo cuando:** las cuatro cuentas pueden registrarse, iniciar sesión y ver su área vacía en la URL de staging, y ninguna puede leer datos de otra.

### Fase 4 — Catálogo, perfiles y buscador (2 semanas)

- [ ] Proveedor: editar "Mi negocio" (fotos, galería, descripción, horarios, zona, contacto)
- [ ] Proveedor: "Mi catálogo" con unidad de venta, opciones genéricas y variantes con precio cerrado
- [ ] Límite de productos según el plan del negocio
- [ ] Comprador: home con categorías, negocios abiertos ahora y promociones del día
- [ ] Comprador: listado por categoría, perfil del negocio y detalle de producto
- [ ] Orden de los listados influido por el plan (Premium primero)
- [ ] Buscador por nombre de negocio y de producto (búsqueda de texto completo de Postgres, tolerante a tildes)
- [ ] Sello de negocio verificado

**Listo cuando:** un negocio carga su catálogo desde el celular y un comprador lo encuentra por categoría y por buscador.

### Fase 5 — Carrito, checkout y pago (2,5 semanas)

**Bloqueante:** el cliente tiene que tener la cuenta comercial abierta en la pasarela. La situación fiscal para operar como recaudador debe estar resuelta antes de activar pagos reales en producción.

- [ ] Elegir la pasarela (ver criterios abajo) y abrir cuenta sandbox
- [ ] Carrito persistente. Un pedido por negocio (si el carrito tiene productos de dos negocios, se generan dos pedidos)
- [ ] Checkout con dirección, costo de envío y resumen
- [ ] Integración de pago con redirección o widget de la pasarela
- [ ] Webhook en una Edge Function: verifica la firma, es idempotente y actualiza `payments` y `orders`
- [ ] Estados de pago: pendiente, aprobado, rechazado, reversado
- [ ] Cancelación y reembolso (según la política que defina el cliente)
- [ ] Hotelería y Servicios profesionales: botón "Solicitar" que abre el chat, sin pago en línea
- [ ] Al aprobarse el pago, se calcula y congela la comisión del pedido

**Criterios para elegir la pasarela:** PSE, tarjetas, Nequi, Daviplata y Bancolombia; buenas tarifas por transacción; webhooks confiables; API de reembolsos; facilidad de alta para el cliente. Candidatas a comparar: Wompi, ePayco y Mercado Pago.

> Como el modelo es de **recaudo centralizado** (todo el dinero entra a la cuenta de Choco Plaza), no hace falta que la pasarela haga split automático. En V1 la liquidación se calcula en el sistema y la transferencia al negocio la hace el administrador (fase 11). Esto amplía las opciones de pasarela y simplifica la integración.

**Listo cuando:** un comprador paga en sandbox con PSE y Nequi, el pedido queda pagado y un reembolso vuelve a reflejarse correctamente.

### Fase 6 — Flujo del pedido y domiciliarios (2 semanas)

- [ ] Proveedor: recibe el pedido pagado en tiempo real (Realtime + notificación push), lo acepta y lo marca "listo"
- [ ] Domiciliario: interruptor disponible / no disponible
- [ ] Al quedar "listo", el pedido se ofrece a los domiciliarios disponibles; el primero que acepta se lo queda (asignación con bloqueo en la base de datos para que no lo tomen dos)
- [ ] Domiciliario: ve punto de retiro y de entrega (enlace a Google Maps), marca "retirado" y "entregado"
- [ ] Pedido sin domiciliario después de X minutos: alerta al administrador
- [ ] Línea de tiempo de estados visible para comprador, negocio y domiciliario
- [ ] Historial de entregas del domiciliario

**Listo cuando:** un pedido recorre todos los estados con tres teléfonos distintos y cada rol ve el cambio sin recargar.

### Fase 7 — Chat interno (1 semana)

- [ ] Conversación comprador ↔ negocio, iniciada desde el perfil, el producto o el pedido
- [ ] Mensajes en tiempo real (Supabase Realtime), con envío de imágenes
- [ ] Notificación al negocio cuando entra un mensaje
- [ ] Indicador de no leídos
- [ ] Para Hotelería y Servicios, el chat es el canal de reserva y acuerdo
- [ ] Sin respuestas automáticas: el chat con el negocio lo responde siempre una persona (el asistente Choco es otra cosa, ver §8)

**Listo cuando:** un comprador consulta, el negocio recibe la notificación y responde, y la conversación queda ligada al pedido.

### Fase 8 — Asistente Choco (1,5 semanas)

Ver la definición completa en §8.

- [ ] Edge Function `assistant` que llama a la API de Claude con herramientas de solo lectura sobre el catálogo
- [ ] Herramientas: buscar negocios, buscar productos, ver detalle de un negocio, ver el estado de mis pedidos
- [ ] Respuestas con tarjetas de negocios y productos que se pueden tocar (no solo texto)
- [ ] Historial de la conversación por usuario
- [ ] Límite de mensajes por día por usuario
- [ ] Registro de uso y costo para el panel de administración
- [ ] Conjunto de 30 a 50 preguntas reales de prueba para medir la calidad antes de lanzar

**Listo cuando:** ante preguntas como "¿dónde consigo pescado fresco hoy?" o "necesito un plomero para hoy", el asistente devuelve negocios reales y abiertos del catálogo, y nunca inventa negocios, precios ni horarios.

### Fase 9 — Planes, PRO, puntos y ofertas laborales (1,5 semanas)

**Bloqueante:** precios de planes, límites y porcentaje de comisión definidos por el cliente.

- [ ] Planes de negocio (Básico, Medio, Premium) con sus límites aplicados en el producto
- [ ] Suscripción PRO del comprador
- [ ] Cobro de suscripciones con la misma pasarela (si soporta cobro recurrente) o cobro manual con vencimiento controlado por el sistema
- [ ] Período gratuito del piloto configurable desde el admin
- [ ] Puntos: se acreditan cuando el pedido se entrega, se ven en Mi cuenta, se canjean en el checkout
- [ ] Ofertas laborales: el negocio publica y administra; solo los usuarios PRO las ven
- [ ] Descuentos exclusivos PRO

**Listo cuando:** cambiar el plan de un negocio cambia sus límites y su posición en los listados sin tocar código.

### Fase 10 — Historias de 24 horas (1 semana)

- [ ] El negocio publica imágenes desde el celular
- [ ] Visor de historias en el home y en el perfil del negocio
- [ ] Vencimiento automático a las 24 horas (pg_cron limpia las vencidas)
- [ ] Contador de vistas para el negocio
- [ ] Moderación: el admin puede ocultar una historia

**Listo cuando:** una historia publicada aparece en el home y desaparece sola al día siguiente.

### Fase 11 — Administración, recaudo y liquidación (2 semanas)

- [ ] Resumen de la plataforma: negocios activos, usuarios, pedidos, volumen, comisión
- [ ] Gestión de negocios: verificación, plan, suspensión
- [ ] Gestión de usuarios y domiciliarios: verificación, suspensión
- [ ] Vista global de pedidos con filtros e intervención manual (cancelar, reasignar domiciliario)
- [ ] Liquidaciones: el sistema agrupa los pedidos entregados de cada negocio por ciclo (ej. semanal), calcula bruto − comisión = neto, el admin hace la transferencia y la marca pagada con comprobante
- [ ] Conciliación: lo cobrado por la pasarela contra lo liquidado a negocios
- [ ] Proveedor: pantalla "Pagos" con ventas cobradas, comisión y liquidaciones recibidas
- [ ] Contenido: promociones del día e historias destacadas
- [ ] Uso y costo del asistente Choco

**Listo cuando:** al cerrar un ciclo, el admin ve cuánto debe a cada negocio, lo marca pagado, y el negocio ve la misma cifra en su panel.

### Fase 12 — Pruebas, piloto y entrega (2 semanas)

- [ ] Pruebas de punta a punta de cada flujo con los cuatro roles en celulares reales (Android de gama media incluido)
- [ ] Prueba en conexión lenta (3G simulado)
- [ ] Revisión de seguridad: políticas RLS, Edge Functions, webhook de pagos
- [ ] Carga de los negocios del piloto (con el equipo de marketing del cliente)
- [ ] Activar pagos reales
- [ ] Acompañamiento del piloto y corrección de errores
- [ ] Guía de uso corta para negocios y domiciliarios (si el cliente la incluye en las condiciones de entrega)
- [ ] Entrega formal y paso a mantenimiento

**Listo cuando:** el piloto opera con pedidos reales pagados y entregados, y el cliente firma la entrega.

---

## 4. Lo que hay que resolver con el cliente, y cuándo bloquea

| Pendiente | Bloquea | Fecha límite |
|---|---|---|
| Aprobación de los prototipos (fases 1 y 2) | Fase 3 en adelante | Fin de la fase 2 |
| Método de inicio de sesión (teléfono o correo) | Fase 3 | Inicio de la fase 3 |
| Situación fiscal y societaria para recaudar | Pagos reales en producción | Antes de la fase 12 |
| Pasarela elegida y cuenta comercial | Fase 5 | Inicio de la fase 5 |
| Política de cancelaciones y reembolsos | Fase 5 | Inicio de la fase 5 |
| Costo de envío (fijo, por zona, lo define el negocio) | Fase 5 | Inicio de la fase 5 |
| Cómo se paga al domiciliario | Fase 6 | Inicio de la fase 6 |
| Precio de planes, límites y comisión | Fase 9 | Inicio de la fase 9 |
| Ciclo de liquidación a negocios | Fase 11 | Inicio de la fase 11 |
| Estructura del piloto (duración, negocios, criterios de éxito) | Fase 12 | Antes de la fase 12 |
| Contenido de los negocios del piloto | Fase 12 | Antes de la fase 12 |
| Revisión de presupuesto por el alcance agregado y nueva fecha de entrega | Todo el proyecto | Antes de la fase 3 |

---

## 5. Pasarela de pago

Se decide al comienzo de la fase 5 comparando Wompi, ePayco y Mercado Pago con los criterios de la fase 5. Puntos de diseño que no cambian con la pasarela:

- El monto se calcula siempre en el servidor, nunca se confía en lo que envía el navegador.
- El webhook es la única fuente de verdad del estado del pago; la redirección al volver del pago solo muestra "procesando".
- Cada evento del webhook se procesa una sola vez (idempotencia por referencia de la pasarela).
- Pedidos en `pendiente_pago` por más de 30 minutos se cancelan solos.

---

## 6. Costos de operación que paga el cliente

El mantenimiento acordado (10 USD/mes) cubre el trabajo, no la infraestructura. Conviene que el cliente tenga las cuentas a su nombre:

| Servicio | Para qué |
|---|---|
| Supabase | Base de datos, fotos, tiempo real. El plan gratuito sirve para desarrollo; producción requiere plan pago |
| Vercel / Netlify | Hosting del frontend (el plan gratuito puede alcanzar al inicio) |
| Pasarela de pago | Comisión por transacción |
| API de Claude | Costo por uso del asistente Choco, según cantidad de mensajes |
| Dominio | choco-plaza o similar |

---

## 7. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| La situación fiscal del cliente no se resuelve | No se puede cobrar en producción | Plantearlo ya por escrito; mientras tanto se desarrolla en sandbox |
| El presupuesto (950 USD) no cubre ≈ 20 semanas de trabajo | Proyecto inviable o entregado a medias | Revisar presupuesto o recortar alcance antes de la fase 3 |
| Pocos domiciliarios activos al lanzar | Pedidos pagados sin entregar | Alerta al admin y opción de que el negocio entregue por su cuenta en el piloto |
| Negocios sin fotos ni catálogo | Plataforma vacía | La carga de contenido con el equipo de marketing del cliente arranca en paralelo con el desarrollo |
| Conexión lenta en Quibdó | Abandono | Presupuesto de peso por página y pruebas en 3G desde la fase 3 |
| Costo del asistente sin control | Gasto mensual imprevisto | Límite de mensajes por usuario y monitoreo de costo en el admin |
| Cambios de pantallas después de aprobado el prototipo | Atrasos | Aprobación por escrito al cerrar la fase 2 |

---

## 8. Asistente Choco

### Qué es

Un asistente conversacional para el **comprador**, disponible en toda la app, que ayuda a encontrar negocios, productos y servicios del catálogo de Choco Plaza y a consultar el estado de sus pedidos. Habla con el tono de la marca y saluda por el nombre.

### Qué no es

- No responde mensajes en nombre de los negocios. El chat comprador ↔ negocio sigue siendo atendido por personas (lo que se dejó fuera de alcance el 8 de octubre).
- No compra ni paga solo. Puede sugerir un producto con un botón "Agregar al carrito", pero la acción la confirma el usuario.
- No inventa: solo responde con lo que devuelven las herramientas sobre el catálogo real.

### Cómo funciona

```
App (comprador) ──► Edge Function "assistant" ──► API de Claude
                          │        ▲
                          ▼        │ resultados
                    Herramientas de solo lectura sobre Supabase:
                    buscar_negocios · buscar_productos · ver_negocio · mis_pedidos
```

- La Edge Function guarda la clave de la API, verifica la sesión del usuario y aplica el límite de mensajes.
- Las herramientas consultan la base con los permisos del usuario, así el asistente solo ve lo que el usuario puede ver.
- La respuesta incluye los IDs de negocios y productos, y la app los dibuja como tarjetas.
- El prompt de sistema y la definición de herramientas son fijos, para aprovechar el caché de prompts y bajar costo y latencia.
- Se registra cada conversación (tokens y costo) para el panel de administración.

### Modelo

Por defecto, **Claude Opus 5.5** (`claude-opus-5-5`) con esfuerzo bajo, que es lo recomendado para una conversación de búsqueda. Si el costo mensual resulta alto para el volumen del piloto, se puede evaluar **Claude Haiku 5.5** (`claude-haiku-5-5`) con el conjunto de preguntas de prueba de la fase 8. Es una decisión de costo contra calidad que conviene tomar con números reales.

### Opcional para PRO

Más mensajes por día o recomendaciones personalizadas según el historial de compras. A definir con el cliente.

---

## 9. Próximo paso

Arrancar la **fase 1**: inicializar git y alinear el home del comprador.
