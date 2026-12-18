# Avances del Proyecto: Chocó Plaza (Territorial Commerce Engine)

A continuación, se detalla el progreso realizado en la construcción del frontend prototipo para Chocó Plaza:

## 1. Configuración Inicial del Entorno
* **Framework y Herramientas:** Se inicializó el proyecto utilizando **React** con **Vite** para asegurar un entorno de desarrollo rápido y moderno.
* **Dependencias:** Se instaló e integró la librería `lucide-react` para proveer un sistema de íconos consistente, moderno y ligero para toda la interfaz.

## 2. Desarrollo del Prototipo Estructural (V1)
* **Maquetación Base:** Se construyó la estructura principal del dashboard (barra lateral, cabecera superior y área de contenido principal) basándose fielmente en el diseño visual (mockup) inicial.
* **Optimización de Espacio:** Se omitió deliberadamente la barra lateral derecha (Vuelos, Movilidad, Instituciones, etc.) según los requerimientos, otorgando así mayor amplitud y protagonismo al contenido central.
* **Componentes Construidos:**
  * Menú de navegación lateral con perfiles e insignias PRO.
  * Buscador y comandos de voz en la cabecera.
  * Hero Banner ("¡Buenos días, Isabel!").
  * Barra de estado en vivo ("El Pulso del Territorio").
  * Carrusel de Historias.
  * Grilla de categorías (Market, Food, Travel, etc.).
  * Tarjetas de promociones del día y oportunidades.
  * Widget de resumen del día.
  * Asistente flotante virtual ("Chocó IA").

## 3. Integración del Sistema de Diseño - DESIGN.md (V2)
* **Tipografía:** Se implementó globalmente la fuente corporativa **Plus Jakarta Sans**, configurando minuciosamente variables tipográficas (ej. `text-headline-xl`, `text-body-md`, `text-label-lg`) para replicar con exactitud el *letter-spacing* y la jerarquía exigida en el sistema de diseño. Además, se aplicó `tabular-nums` a los números de métricas para lograr un alineamiento perfecto.
* **Paleta de Colores Corporativa (Chocó Biosphere):**
  * Los fondos (Background) se adaptaron al Neutral Canvas (`#f8fafc`).
  * La barra lateral pasó al tono corporativo *Dark Pacific Teal* (`#082f2f` y `#042424`).
  * Los botones de llamada a la acción y elementos activos utilizan *Pacific Emerald* (`#00b074`).
  * Alertas y *badges* (PRO) utilizan *Solar Amber* (`#f59e0b`).
* **Elevación, Sombras y Geometría:**
  * Se implementaron 3 niveles de sombras atmosféricas tintadas para crear la sensación de profundidad.
  * Se aplicaron reglas precisas para los bordes (radii): 8px para interacciones secundarias, 16px para tarjetas principales y 9999px (pill) para los tags y los elementos de búsqueda.
* **Micro-interacciones:** Se pulió el UI/UX para añadir suaves transiciones (hovers) de levante (`translateY`) sobre las tarjetas, categorías y botones, mejorando la sensación premium e interactiva.

## 4. Inyección de Contenido Multimedia Premium (V3)
* **Generación de Imágenes con IA:** Se generaron 7 imágenes de altísima resolución, culturalmente precisas y profesionales, dedicadas a la sección de "Historias", solucionando los vínculos rotos que se tenían inicialmente:
  1. *Artesanías del Chocó* (Cestas de colores vivos y tallas en madera).
  2. *Sabores del Pacífico* (Platillos gastronómicos tradicionales en alta calidad fotográfica).
  3. *Moda Afro Chocoana* (Retratos con patrones vibrantes).
  4. *Turismo de Naturaleza* (Selva pacífica exuberante y cascadas).
  5. *Música y Tradición* (Interpretación tradicional de marimba).
  6. *Emprendedores Locales* (Retratos cálidos y profesionales).
  7. *Vive el Río Atrato* (Fotografía cinemática de un bote tradicional durante la "golden hour").
* **Integración Local:** Estas imágenes fueron exportadas e insertadas de forma local en la ruta `/src/assets`, garantizando que la aplicación cargue los recursos multimedia de forma robusta e independiente de redes externas de prueba.

## 5. Fase 1 del plan: prototipo del comprador alineado con el documento maestro (11 nov 2026)
* **Alcance corregido:** cuatro categorías (Alimentación, Comercio general, Hotelería, Servicios profesionales); historias de los negocios en lugar de historias culturales; se quitaron "El Pulso del Territorio", el resumen con métricas de la plataforma, vuelos, rutas fluviales, trámites y movilidad.
* **Mobile-first:** barra superior y navegación inferior en celular; barra lateral de 280 px solo en escritorio.
* **Recorrido completo con datos de ejemplo:** inicio, categoría, búsqueda, perfil del negocio, producto con opciones de precio cerrado, carrito (un pedido por negocio), checkout con métodos de pago colombianos, confirmación, mis pedidos con línea de tiempo y domiciliario, chat con negocios, ofertas de empleo (solo PRO), mi cuenta con puntos y PRO.
* **Hotelería y servicios:** sin carrito; se solicita por chat.
* **Asistente Chocó:** panel accesible desde todas las pantallas, que busca en el catálogo de demostración y muestra tarjetas de negocios, productos y pedidos.
* **Sistema de diseño:** tokens unificados en `src/styles/tokens.css`; DESIGN.md alineado con el documento maestro. El texto sobre el verde es teal oscuro para cumplir contraste AA.
* **Pendiente:** comprimir las fotos locales (~1 MB cada una) y publicar el prototipo en una URL.

## 6. Fase 2 del plan: prototipos de negocio, domiciliario y administrador (11 nov 2026)
* **Selector de roles (`/demo`):** permite pasar entre los cuatro roles. En la plataforma real son cuentas separadas.
* **Roles conectados en la demo:** un pedido hecho por el comprador le llega al negocio; el negocio lo acepta y lo marca listo; el domiciliario lo acepta, lo recoge y lo entrega; el comprador ve cada cambio en su línea de tiempo y el admin lo ve en la vista global.
* **Negocio (`/proveedor`, celular y escritorio):** resumen con interruptor de abierto/cerrado, pedidos (aceptar, rechazar con reembolso, marcar listo, desglose de comisión), catálogo con editor de opciones y precios cerrados y límite por plan, mi negocio, historias con vistas, mensajes, ofertas laborales, pagos y liquidaciones, mi plan, configuración.
* **Domiciliario (`/domiciliario`, solo celular):** disponible / no disponible, pedidos ofrecidos, aceptar o rechazar, entrega en dos pasos (recoger y entregar) con enlaces a Google Maps y llamada, historial y ganancias.
* **Administrador (`/admin`, solo escritorio):** resumen con indicadores, gráfico de pedidos por día, alertas y uso del asistente Chocó; verificación de negocios y domiciliarios; planes y suspensiones; pedidos globales con reasignación de domiciliario; liquidaciones por negocio y conciliación; promociones del día e historias destacadas u ocultas.
* **Valores de ejemplo a confirmar con el cliente:** comisión 10 %, domicilio $4.000, límites de 10 y 50 productos para los planes Básico y Medio, ciclo de liquidación semanal y pago al domiciliario.

## 7. Fase 3 del plan: fundaciones técnicas (11 nov 2026, en curso)
* **Esquema de base de datos** en `supabase/migrations/`: 24 tablas del modelo de datos, RLS en todas, funciones auxiliares de rol, triggers que protegen los campos que solo cambia el admin, límite de productos por plan validado en la base, alta automática de perfil, negocio o domiciliario al registrarse, y buckets `media` y `avatars`.
* **Seed de demostración** (`supabase/seed.sql`), generado desde los datos del prototipo.
* **Autenticación por correo y contraseña** con Supabase: registro por rol (comprador, negocio, domiciliario), ingreso, guard por rol, pantalla "en revisión" para negocios y domiciliarios sin verificar, cierre de sesión.
* **Modo demo** (`VITE_DEMO_MODE`): con `true` el prototipo se ve sin cuentas; con `false` cada área exige su rol.
* **TypeScript** gradual (archivos nuevos en TS), **PWA** instalable con caché de imágenes y **`vercel.json`** listo para el deploy.
* **Pendiente:** aplicar el SQL en el proyecto de Supabase (el conector MCP no tiene acceso a ese proyecto), correr `scripts/verificar-rls.mjs`, publicar en Vercel y generar los tipos de la base.

## 8. Datos reales por cuenta y fase 4 del catálogo (24 nov 2026)
* **Esquema y seguridad:** migración de funciones privadas e índices aplicada; quedan 2 avisos esperados (`order_courier`, intencional, y la protección de contraseñas filtradas, que se activa en el panel de Auth).
* **Cuentas reales sin datos de ejemplo:** comprador (puntos, direcciones, PRO, pedidos y chat propios), negocio (perfil, portada, catálogo con fotos, historias y vacantes en Supabase, con primeros pasos) y domiciliario (nombre y disponibilidad en Supabase).
* **Guard:** el modo demo solo aplica sin sesión; con sesión siempre se exigen rol y verificación.
* **Catálogo del comprador desde Supabase** (`src/state/Catalog.jsx`): inicio, categorías, búsqueda, perfil del negocio, producto, carrito y asistente Chocó leen los negocios verificados, productos e historias reales.
* **Pendiente fase 4:** búsqueda de texto completo en la base (hoy se filtra en el navegador, suficiente para el piloto), galería de fotos del negocio y horarios estructurados para calcular "abierto ahora".

## 9. Modo real para pruebas (24 nov 2026)
* `VITE_DEMO_MODE=false` en `.env.local`: ningún dato de ejemplo aparece. Sin sesión, la app muestra el catálogo real y botones para ingresar.
* Borrados de la base los 14 negocios y 25 productos del seed (se pueden recargar con `supabase/seed.sql`). Quedan solo negocios reales.
* Empleos lee las vacantes reales (visibles para PRO); el botón "Avanzar estado" y el selector de roles quedan solo para la demo.
* Panel del administrador con datos reales (`src/panels/admin/AdminReal.jsx`): indicadores, verificación de negocios y domiciliarios, planes, suspensiones, pedidos, liquidaciones y moderación de historias.
* El checkout sigue siendo un pago simulado, avisado en pantalla, hasta la fase 5.

## 10. Pedidos probados, publicación y chat real (1 dic 2026)
* **Pedidos:** la migración de pedidos y estados está aplicada. Dos pedidos reales recorrieron todo el flujo (pagado → en preparación → listo → asignado → en camino → entregado) con comprador, negocio y domiciliario, con pago simulado y puntos acreditados.
* **Repositorio y publicación:** código en GitHub (`brandon-campus/chocoplaza`, rama `main`) y app publicada en https://choco-plaza.vercel.app/.
* **Chat comprador ↔ negocio en Supabase (fase 7):** las conversaciones y los mensajes se guardan en la base y llegan en tiempo real a las dos partes, con contador de no leídos. Se abre desde el perfil del negocio, el producto (hotelería y servicios), el pedido y las ofertas de empleo. Sin sesión, lleva a ingresar y vuelve a la misma pantalla. Solo las cuentas de comprador pueden iniciar una conversación.
* **Probado en la base:** el comprador crea la conversación y escribe; el negocio ve el mensaje como no leído, responde y lo marca leído; un negocio no puede abrir conversaciones y una cuenta ajena no ve ni escribe mensajes.
* **Pendiente del chat:** envío de imágenes, ligar la conversación a un pedido concreto y notificación push al negocio (hoy el aviso es el contador dentro de la app).
* **Pendiente de configuración:** en Supabase → Authentication → URL Configuration, poner `https://choco-plaza.vercel.app` como Site URL y agregar `https://choco-plaza.vercel.app/ingresar` a las Redirect URLs; activar la protección de contraseñas filtradas.
* **Panel del negocio con datos reales:** "Ventas de hoy" y "Pedidos de hoy" se calculan con los pedidos pagados del día (sin cancelados ni reembolsados); el editor de productos permite poner un "precio antes" opcional por opción, que pone el producto en las promociones del día con su descuento (la base rechaza un precio antes menor o igual al actual); al abrir una historia, cada comprador suma una vista (una por historia), y el negocio ve el total. "Visitas al perfil" sigue pendiente.
* **Base ordenada:** el historial de migraciones de Supabase quedó alineado con los 5 archivos de `supabase/migrations/`, así `supabase db push` ya no intenta reaplicarlos. Los tipos de la base se generaron en `src/lib/database.types.ts` y el cliente de Supabase los usa.
* **Permisos probados:** 23 pruebas como visitante anónimo (no ve datos privados, no crea negocios, pedidos ni fotos) y 34 con las cuentas reales: comprador, dos negocios, dos domiciliarios y admin. Entre otras cosas, el comprador no puede darse PRO ni puntos, ni marcar pedidos o pagos; un negocio no se sube de plan, no ve pedidos de otro ni direcciones de clientes; un domiciliario no se verifica solo ni mueve pedidos ajenos. Todas pasaron. La prueba queda en `supabase/tests/permisos.sql` para repetirla.

## 11. Asistente Chocó en n8n, SEO y experiencia de uso (2 al 4 dic 2026)
* **Rol `n8n_asistente`** (migración `20261202120000_rol_n8n_asistente.sql`): n8n se conecta directo a Postgres con este usuario. Lee el catálogo público (categorías, negocios verificados, productos y variantes activos) y lee y crea conversaciones y mensajes del asistente. No edita ni borra, y no tiene acceso a pedidos, pagos, perfiles, direcciones, chat, carritos, usuarios ni funciones internas. Probado: 18 de 18 OK. La contraseña se puso aparte y no está en el repositorio.
* **Categorías:** las 4 categorías, el flag `checkout` y la clave foránea `businesses.category → categories.slug` ya existían desde el esquema inicial. Se actualizaron las descripciones (migración `20261202130000_descripciones_categorias.sql`). Hotelería y servicios no usan carrito: el frontend muestra "Solicitar por chat" y la base rechaza pedidos de esas categorías en `place_orders`.
* **Pendiente:** el flujo de n8n debe filtrar siempre por el `user_id` de quien escribe, porque el rol puede leer el historial del asistente de todos los usuarios.
* **Widget conectado:** con sesión, cada mensaje se envía por POST directo al webhook de producción de n8n (`https://adhereapp.app.n8n.cloud/webhook/choco-plaza-asistente`, se puede cambiar con `VITE_ASSISTANT_WEBHOOK_URL`) con `message`, `user_id` y `conversation_id`, y se muestra la respuesta del mismo webhook. Queda publicada también la Edge Function `asistente` (`supabase/functions/asistente`) como alternativa más segura (toma el `user_id` del token y guarda la clave del webhook como secreto), sin usar por ahora. Las respuestas pintan tarjetas de los negocios y productos que devuelve la IA. Las preguntas por pedidos se siguen respondiendo en la app con los pedidos propios. Mensajes de hasta 500 caracteres; si n8n no responde en 60 segundos se muestra un aviso.
* **Chocó solo con sesión:** sin sesión, el asistente no deja escribir. Muestra un mensaje de Chocó con "Ingresar" (vuelve a la misma página después) y "Crear cuenta gratis". La búsqueda local sin IA queda solo en modo demo.
* **Flujo de n8n ajustado y probado:** parámetros de Postgres como lista (las comas ya no rompen las consultas), `buscar_productos` devuelve el precio y la unidad de hotelería y servicios, modelo `gemini-2.5-flash` (`gemini-3-flash-preview` fallaba con dos herramientas a la vez) y respuestas en texto plano. Probado contra el webhook de producción: carne, arroz y cemento en un mensaje; abogado → Bufete Mosquera desde $80.000.
* **Marca, íconos y SEO para el lanzamiento:**
  * Ícono propio de Chocó Plaza: una "C" verde con un punto ámbar sobre fondo verde oscuro. Reemplaza el favicon por defecto de Vite. `npm run iconos` (`scripts/generar-iconos.mjs`) genera el favicon (`.ico` y `.svg`), el ícono de iPhone, los íconos de la app instalable (incluido el maskable), el logo de la app (`logo-mark.svg`) y la imagen para redes (`og-image.png`, 1200 × 630).
  * `index.html`: título, descripción, canonical, Open Graph y Twitter (vista previa al compartir por WhatsApp o Facebook), región Quibdó, y datos estructurados de la organización y del buscador del sitio.
  * Cada página pone su título y descripción (`src/lib/seo.js`). Negocio y producto agregan datos estructurados (`LocalBusiness`/`Hotel`/`Restaurant` y `Product` con precio en COP). Cuenta, carrito, pedidos, chat, empleos, ingresar y paneles quedan fuera de los buscadores (`noindex`).
  * `sitemap.xml` y `robots.txt` se generan en cada build (`prebuild` → `scripts/generar-sitemap.mjs`) con las categorías, los negocios verificados y sus productos activos.
  * Manifiesto de la app instalable con íconos PNG, accesos directos y colores de la marca. `vercel.json` con caché larga para `/assets` y encabezados de seguridad.
* **Interacción y movimiento** (`src/lib/interactions.js` y `src/styles/motion.css`, sin librerías):
  * Toque: los botones, tarjetas y chips se hunden y rebotan, con una onda desde el punto tocado. Vibración corta en Android en los botones principales.
  * Scroll: tarjetas y secciones aparecen en cascada al entrar en pantalla, la portada del inicio tiene parallax y la barra superior toma sombra al bajar.
  * Entrada suave de cada pantalla, imágenes con fundido al cargar, carrito y contadores que saltan al cambiar, pastilla animada en la barra inferior, botón de Chocó que late, asistente que sube con rebote, mensajes y avisos que entran con resorte.
  * Todo se apaga si el teléfono tiene activado "reducir movimiento".
* **Barra superior en celular:** el logo se montaba sobre "Quibdó". Por debajo de 600 px se oculta la ubicación, que ya aparece en la portada.
* **Datos de prueba de Quibdó** (script `supabase/scripts/20261202_datos_prueba_quibdo.sql`): 8 negocios verificados en zonas de Quibdó con 17 productos, horarios y tiempos de entrega. LimaLimón, Labora y Envica se reconvirtieron en Moda Atrato, Carnes del Atrato y Tienda Doña Nelly, con sus dueños y los 2 pedidos de prueba. Los otros 5 no tienen dueño todavía. Ferretería El Progreso y Belleza Afro Quibdó quedan cerrados para probar el filtro.
* **Pendientes para el lanzamiento:**
  * Asignar dueño a los 5 negocios sin dueño. La persona se registra como negocio, se borra el negocio vacío que se le crea al registrarse y se pone su `id` en `owner_id` (cada cuenta tiene un solo negocio).
  * En Supabase Auth, poner `https://choco-plaza.vercel.app` como Site URL y en las Redirect URLs.
  * Dar de alta el sitio en Google Search Console y enviar `/sitemap.xml`.
  * Si se pasa a un dominio propio: cargar `VITE_SITE_URL` en Vercel y cambiar el dominio escrito en `index.html` (canonical, Open Graph y datos estructurados).
  * Las vistas previas en redes muestran siempre la tarjeta general del sitio, porque la app no se renderiza en el servidor.
  * Quedan 4 o 5 conversaciones de prueba del asistente en la cuenta de comprador de prueba.

## 12. Admin: control de todos los actores y estadísticas (4 dic 2026)
Pedido del cliente: ver los paneles de negocios y domiciliarios "como usuario", tener más control sobre cada actor y seguir los movimientos económicos y los despachos.
* **Estadísticas** (`/admin/estadisticas`): período de hoy, 7, 30 o 90 días, o fechas a elección (hasta un año).
  * Dinero: ventas, comisión de Chocó Plaza, envíos de los domiciliarios, ticket promedio, cancelados, liquidaciones por pagar y pagadas. Gráfico por día de ventas, pedidos o comisión.
  * Despachos: pedidos en curso, listos sin domiciliario, pedidos por estado y tiempo promedio de cada tramo (el negocio acepta, preparación, buscar domiciliario, recoger, llevar al cliente).
  * Rankings: negocios que más venden, domiciliarios con más entregas, ventas por categoría y zonas con más pedidos (zona del negocio, porque la dirección del pedido no guarda barrio).
  * **Exportar a Excel**: descarga en CSV los pedidos del período, hasta 10.000.
  * Se calcula en el servidor sobre todos los pedidos con la función `admin_stats` (migración `20261204120000_estadisticas_admin.sql`). Solo la puede usar un admin: probado que un comprador recibe error y que `anon` no tiene permiso. Los tiempos salen de `order_events`, que ya registraba cada cambio de estado, así que no hizo falta una tabla nueva.
* **Fichas** de cada actor (se llega desde cualquier nombre en las tablas del admin):
  * Negocio (`/admin/negocios/:id`): datos y dueño; verificar, rechazar, suspender o activar; cambiar plan; abrir o cerrar; movimientos del período con gráfico y tiempos; productos con interruptor para ocultarlos; últimos pedidos; liquidaciones.
  * Domiciliario (`/admin/domiciliarios/:id`): datos, verificar o suspender, entregas, ganancia por envíos, tiempos de entrega y últimos pedidos.
  * Comprador (`/admin/compradores/:id`): pedidos, gasto total, ticket promedio y suscripción.
* **Ver como** (botón en la ficha de negocio y de domiciliario): abre el panel real de ese actor con sus datos, tal como lo ve él, también para negocios sin dueño. Una franja ámbar arriba avisa que es solo lectura y tiene "Salir", que vuelve a la ficha.
  * Solo lectura: cualquier acción (aceptar pedidos, editar catálogo, abrir o cerrar, historias, empleos, disponibilidad del domiciliario) muestra un aviso y no escribe nada. Las acciones del admin se hacen desde la ficha.
  * Los mensajes entre el negocio y sus clientes no se muestran: son privados y el admin no tiene acceso a ellos.
  * Se guarda en la pestaña del navegador (sessionStorage) y se cierra solo al volver al panel de admin.

## 13. Admin: apariencia y contenido, resumen en vivo (4 dic 2026)
Pedido del cliente: que el admin sienta que controla la plataforma. Hasta ahora no podía cambiar el logo ni los textos de bienvenida, y la portada era una sola foto fija.
* **Apariencia y contenido** (`/admin/apariencia`, nuevo en el menú). Lo que se guarda llega en vivo a quien tenga la app abierta, sin publicar una versión nueva. Al lado hay una vista previa en celular que muestra los cambios antes de guardar. Si se intenta salir con cambios sin guardar, el navegador avisa.
  * Marca: logo (PNG, JPG o WebP; mejor un PNG cuadrado y transparente), nombre de la app y eslogan. Se ve en la barra superior, al ingresar y registrarse, en los paneles y en la pestaña del navegador. El ícono de la app instalada en el celular se cambia con una versión nueva (`scripts/generar-iconos.mjs`). No se aceptan SVG: el bucket no los permite, y un SVG público puede llevar código.
  * Fotos de portada: subir varias a la vez, con texto y crédito del fotógrafo. Se ordenan arrastrando o con flechas, se encienden y apagan, y se borran (también el archivo). Las fotos grandes se achican en el navegador a 1920 px en WebP antes de subir. Sin fotos cargadas, la portada muestra 5 fotos de la región que vienen con la app.
  * Textos: línea de arriba de la portada, subtítulo de bienvenida, ejemplo del buscador, saludo de Chocó e invitación a crear cuenta, y títulos y textos de los dos banners del inicio. Cada uno tiene contador de caracteres y "Restaurar". Se guarda solo lo que difiere del texto por defecto.
  * Anuncio general: barra arriba de toda la app con texto, enlace (pantalla de la app o https) y fechas opcionales de inicio y fin. Quien la cierra no la vuelve a ver en esa visita.
* **Portada del inicio:** carrusel con fundido cada 6 segundos y zoom lento. Tiene puntos para elegir foto y se puede deslizar con el dedo. Se pausa con el cursor encima o con la pestaña oculta, y queda quieto si el teléfono tiene "reducir movimiento".
* **Resumen del admin:**
  * Saludo con el nombre del admin y una franja "En vivo" con pedidos en curso, pedidos listos sin domiciliario y ventas de hoy contra ayer.
  * Accesos rápidos a verificar negocios, domiciliarios, fotos, textos, anuncio y estadísticas.
  * Actividad reciente: pedidos, entregas y registros nuevos.
  * El panel del admin se recarga solo cuando entra o cambia un pedido, y avisa "Nuevo pedido X".
* "Estadísticas" quedó en el menú del admin real; antes solo aparecía en el de la demo.
* Base de datos (migración `20261204150000_apariencia_contenido.sql`): tablas `site_settings` (una fila con `content` en jsonb) y `hero_slides`. Todos leen y solo el admin escribe. Hay una política para que el admin suba a `media/site/`, y las dos tablas están en Realtime. Probado: un comprador lee pero no puede modificar; el admin modifica y ve también las fotos apagadas.

## 14. Recuperar contraseña (18 dic 2026)
Reporte del cliente (reunión del 4 dic): intentó recuperar su cuenta y terminó creando otra. Causa: el flujo no existía. No había enlace en Ingresar, ni pantallas, ni llamada a Supabase.
* **Flujo nuevo:** "¿Olvidaste tu contraseña?" en `/ingresar` → `/recuperar` pide el correo y Supabase envía el enlace → `/nueva-clave` para escribir la contraseña dos veces → entra con sesión iniciada al panel de su rol.
  * El mensaje no dice si el correo tiene cuenta, para que nadie pueda averiguar quién está registrado.
  * Enlace vencido o usado: lo explica y ofrece pedir otro. Si un enlace válido cae en otra pantalla, se lleva igual a `/nueva-clave` (`src/lib/recoveryLink.ts`).
  * Al registrarse con un correo que ya existe, Supabase no avisa ni envía nada. La pantalla "Revisa tu correo" ahora ofrece recuperar la contraseña.
  * En el panel del negocio, Configuración → "Cambiar contraseña" envía ese mismo correo a la cuenta. En "Ver como" y en la demo solo muestra un aviso.
* **URL de Supabase Auth**, comprobadas desde afuera el 18 dic: el Site URL es `https://choco-plaza.vercel.app` (reemplaza lo pendiente en las secciones 9 a 11). Ese dominio acepta cualquier ruta, incluida `/nueva-clave`. `localhost:5173` no está permitido: en desarrollo el enlace lleva a producción.
* Probado en Chrome con Supabase simulado. Falta probarlo con un correo real.
* **Pendiente:** confirmar que haya un SMTP propio en Supabase → Authentication → SMTP. Sin él, Supabase solo envía a los miembros del equipo del proyecto y con un tope bajo por hora.

## 15. Asistente Chocó por la Edge Function (18 dic 2026, sin desplegar)
* El widget llama a la Edge Function `asistente` y ya no al webhook de n8n (reemplaza lo indicado en "Widget conectado", sección 11). El `user_id` sale del token de sesión. Se quitó `VITE_ASSISTANT_WEBHOOK_URL`.
* **Orden obligatorio para publicarlo:** 1) cargar los secretos `N8N_WEBHOOK_URL`, `N8N_HEADER_NAME` y `N8N_HEADER_VALUE` (al 18 dic la función responde 503 porque falta al menos uno); 2) desplegar el frontend y probar con sesión; 3) recién ahí activar la autenticación por header en el webhook de n8n.

## 16. Nombre con tilde: Chocó Plaza (18 dic 2026, sin desplegar)
* El nombre correcto es **Chocó Plaza**. Se corrigió en el título, los metadatos, Open Graph, el manifiesto, los datos estructurados, la interfaz, la imagen para redes y la documentación. El asistente ahora se llama **Chocó**. El dominio, las rutas y los identificadores del código siguen sin tilde.
* **Pendiente:** aplicar la migración `20261218120000_nombre_choco_con_tilde.sql` (mensajes de error de la base), volver a publicar la Edge Function `asistente`, revisar el nombre en el prompt de n8n y reemplazar el logo cuando lo mande el cliente.

## 17. Barra inferior fija en celular (18 dic 2026)
* Reporte: al hacer scroll, la barra de navegación inferior se despegaba del borde. No se reprodujo con la app tal cual en Chrome emulando un celular; sí al agregar contenido más ancho que la pantalla, que agranda la página y saca la barra de su lugar.
* Arreglo (`src/styles/app.css`): en celular el contenido ya no puede ensanchar la página (`overflow-x: clip` en `.main`), la barra mide siempre lo mismo aunque cambie el área segura, y su fondo sigue por debajo del borde.
* Falta confirmarlo en el teléfono donde se vio, también con sesión iniciada y con la app instalada.

## 18. Historias agrupadas por negocio (18 dic 2026)
* La fila del inicio muestra un solo círculo por negocio, con la foto de portada (todavía no hay un logo propio por negocio). Al tocarlo se ven sus historias de la más vieja a la más nueva, empezando por la primera sin ver; al terminar sigue con el próximo negocio.
* El anillo de color indica que quedan historias sin ver; en gris, que ya se vieron todas. Los negocios con historias sin ver van primero. El perfil del negocio usa el mismo anillo.
* Lo visto se guarda en el dispositivo, por cuenta, y para los compradores también se lee de `story_views` (`src/state/stories.js`). No cambió la base de datos ni el contador de vistas del negocio.
