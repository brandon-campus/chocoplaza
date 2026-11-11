# Choco Plaza — Documento Maestro del Proyecto

> Versión: 3.0
> Fecha: Noviembre 2026
> Autor: Brandon Candia para Ricardo Gonzalez Cordoba
> Estado: Prototipo visual presentado al cliente — pendiente de alineación antes de desarrollo

---

## 1. El Problema

En Quibdó, departamento del Chocó, la oferta de comercio y servicios está dispersa: para comprar o contratar algo, las personas tienen que moverse físicamente a cada punto de venta, sin un canal digital que les permita descubrir, comparar y pedir desde su casa. Muchos negocios locales —carnicerías, tiendas de barrio, ferreterías, salones de belleza, restaurantes, hoteles, profesionales independientes— tampoco tienen presencia web ni capacidad de gestionar pedidos, cobros o delivery por su cuenta.

Esto deja a los comercios locales fuera del comercio digital y a los usuarios sin una forma simple de acceder a lo que ofrece su ciudad desde una sola pantalla.

---

## 2. La Solución

Choco Plaza es una **web application tipo marketplace**, diseñada mobile-first, que centraliza la oferta de negocios locales de Quibdó en un mismo ecosistema digital.

- Catálogo de negocios navegable por categoría
- Carrito, checkout y pago en línea para productos
- Red propia de domiciliarios para la entrega
- Chat interno para consultas y coordinación
- Historias de 24 horas para que cada negocio muestre su día a día
- Bolsa de ofertas laborales publicadas por los negocios
- Recaudo centralizado: la plataforma cobra y liquida al negocio descontando su comisión

A futuro puede crecer hacia un ecosistema territorial más amplio, pero esta versión se concentra exclusivamente en el marketplace de negocios.

---

## 3. Usuario Objetivo

### Usuario primario
Habitantes de Quibdó que hoy deben trasladarse físicamente para comprar o contratar servicios. Acceden principalmente desde el celular y buscan simplicidad: encontrar un negocio, pedir y recibir sin fricción. Una parte relevante de esta población tiene baja familiaridad con herramientas digitales, por lo que la interfaz debe priorizar claridad sobre densidad de funciones.

**El producto es para el consumo cotidiano del habitante de Quibdó**, no para el comprador turista. El catálogo se construye sobre la compra frecuente y de ticket bajo —la carne del día, el almuerzo, el arreglo de la casa— porque es lo que sostiene la frecuencia de uso y, con ella, la comisión por transacción. La artesanía y los productos con identidad regional pueden existir como una categoría más, nunca como el eje del catálogo.

### Usuarios secundarios (fase 2+)
- Gremios de transporte local (puerta a puerta, mototaxis, taxis)
- Instituciones públicas, para difusión de información comunitaria
- Usuarios de otros municipios del Chocó, si el modelo se replica

---

## 4. Propuesta de Valor

> "Todo lo que necesitás de tu ciudad, desde una sola pantalla."

- Un solo lugar para descubrir, pedir y pagar a los negocios locales de Quibdó
- Pago en línea con entrega a domicilio, sin tener que salir de casa
- Red propia de domiciliarios identificados y exclusivos de la plataforma
- Visibilidad y canal de venta digital para negocios que hoy no tienen presencia web
- Identidad visual del Pacífico colombiano, no una plantilla genérica

---

## 5. Decisiones de Producto

Marco de trabajo para todo el desarrollo. Cuando el prototipo visual y este documento difieran, **manda este documento**.

### 5.1 El panel del proveedor es un canal de venta, no un software de gestión

El negocio entra a Choco Plaza para **vender más**, no para administrar su operación interna.

Queda fuera: facturación electrónica DIAN, integración con básculas u otro hardware, monitoreo de cadena de frío, trazabilidad de lotes y vencimientos, control de mermas, checklists de higiene, gestión de proveedores y reportes operativos.

### 5.2 Un panel universal para todos los rubros

No se construye una interfaz distinta por categoría. Hay **un solo panel** que se adapta mediante dos campos configurables al dar de alta el negocio:

| Campo | Carnicería | Ropa | Hotelería | Servicios |
|---|---|---|---|---|
| **Unidad de venta** | Presentación | Unidad | Noche | Hora o trabajo |
| **Opciones del producto** | Tipo de corte | Talla, Color | Tipo de habitación | — |

Las opciones son genéricas: el negocio define el nombre de la opción y sus valores. El mismo mecanismo sirve a cualquier rubro futuro sin programar nada nuevo.

### 5.3 Todos los productos se venden en presentaciones de precio cerrado

No existe la venta por peso variable. Un carnicero publica "Bandeja de pulpa 500 g — $12.000", nunca "pulpa a $24.000 el kilo". Es condición para que funcione el pago anticipado.

### 5.4 Una cuenta, un rol

Comprador, negocio, domiciliario y administrador son **inicios de sesión distintos**. Una persona que quiere comprar y vender tiene dos cuentas. Esto mantiene cada interfaz simple y evita duplicar la lógica de permisos en cada pantalla.

### 5.5 Diseño mobile-first

Se diseña primero para celular y se adapta a escritorio, salvo el panel de administración, que es solo escritorio.

### 5.6 Las métricas de la plataforma son del administrador

Los indicadores de volumen —negocios activos, usuarios registrados, transacciones, tendencias— viven en el panel de administración. En el home público, la credibilidad se construye mostrando **las fotos y los perfiles de los negocios reales**.

### 5.7 Las categorías de primer nivel son cuatro

Alimentación, Comercio general, Hotelería y Servicios profesionales. Todo rubro entra dentro de una de ellas: los restaurantes y la comida rápida van dentro de Alimentación, no como categoría aparte en la portada.

---

## 6. Modelo de Monetización

### 6.1 Usuarios compradores

| | Gratuito | Choco Plaza PRO |
|---|---|---|
| Acceso | Registro obligatorio, por control de seguridad | Suscripción mensual |
| Compra | Sí | Sí |
| Puntos de fidelización por compra, canjeables | Sí | Sí |
| Descuentos exclusivos | — | Sí |
| Acceso prioritario en momentos de alta demanda | — | Sí |
| Ver ofertas laborales publicadas por los negocios | — | Sí |

Los puntos de fidelización cumplen una función táctica además de comercial: incentivan que el comprador pague **dentro** de la plataforma y no por fuera con el proveedor, que es donde se pierde la comisión por transacción.

### 6.2 Negocios proveedores

Tres planes de suscripción, más comisión por transacción en todos ellos.

| Plan | Para quién | Incluye |
|---|---|---|
| **Básico** | Emprendedores que arrancan: manicuristas, peluqueros, oficios | Perfil del negocio (nombre, foto del local, dirección, teléfono) y listado de productos o servicios |
| **Medio** | Negocios establecidos | Mayor cantidad de productos publicables y rotación de catálogo |
| **Premium** | Negocios estructurados, tipo carnicería o restaurante | Todo lo anterior, más posición destacada en el catálogo y la gestión publicitaria a cargo del equipo de marketing de Choco Plaza |

Lo que el plan cambia **dentro del producto**: cantidad de productos publicables, posición en los listados de categoría y acceso a las métricas del propio negocio. La gestión de marketing del plan Premium es un servicio humano que presta el cliente, no una funcionalidad del software.

*[a confirmar con el cliente: precio de cada plan, límite exacto de productos por plan y porcentaje de comisión por transacción]*

---

## 7. Funcionalidades

### Versión 1

**⭐ Catálogo de negocios**
- Cuatro categorías de primer nivel: Alimentación, Comercio general, Hotelería, Servicios profesionales
- Perfil de negocio: foto de portada, galería, descripción, horarios, zona, datos de contacto
- Catálogo de productos o servicios con precio, foto y opciones configurables
- Buscador por nombre de negocio y producto
- Orden de los listados influido por el plan del negocio

**⭐ Carrito, checkout y pago en línea**
- Carrito persistente por usuario
- Checkout con dirección de entrega y resumen del pedido
- Integración con pasarela de pago colombiana *(proveedor a definir; debe soportar modelo marketplace, tarjetas, PSE y billeteras locales como Nequi, Bancolombia A La Mano y DaviPlata)*
- Estados de pago: pendiente, aprobado, rechazado, reversado
- Cancelaciones y reembolsos

**Alcance del pago en línea por categoría:**

| Categoría | Flujo |
|---|---|
| Alimentación | Carrito, checkout y pago en línea |
| Comercio general | Carrito, checkout y pago en línea |
| Hotelería | Solicitud y coordinación por chat, sin pago en línea |
| Servicios profesionales | Solicitud y coordinación por chat, sin pago en línea |

**⭐ Recaudo centralizado y liquidación**
- Choco Plaza cobra la totalidad de la venta
- Retiene su comisión por transacción
- Liquida el saldo al negocio según el ciclo definido
- El proveedor ve sus ventas cobradas, la comisión aplicada y las liquidaciones recibidas
- El administrador cuenta con vista de conciliación

**⭐ Flujo del pedido (productos)**
1. El usuario arma el carrito y paga
2. Le llega el pedido pagado al negocio
3. El negocio lo prepara y marca "listo"
4. Se ofrece el pedido a los domiciliarios disponibles
5. Un domiciliario acepta, retira y entrega
6. Estados visibles para los tres roles en todo momento

**⭐ Chat interno**
- Para productos: consultas antes de comprar y soporte después del pedido
- Para hotelería y servicios profesionales: es el canal donde se acuerda la reserva o el trabajo
- Notificación al proveedor cuando entra un mensaje
- **Sin respuestas automatizadas ni bot en el chat con el negocio.** Confirmado fuera de alcance con el cliente el 8 de octubre: es un proyecto aparte. El asistente Choco (abajo) es una función distinta y no responde en nombre de los negocios

**⭐ Asistente Choco**
- Asistente conversacional para el comprador, disponible en toda la app
- Ayuda a encontrar negocios, productos y servicios del catálogo real y a consultar el estado de los pedidos propios
- Responde con tarjetas de negocios y productos que se pueden abrir, no solo con texto
- Solo usa información del catálogo: no inventa negocios, precios ni horarios
- Puede sugerir agregar un producto al carrito, pero la compra la confirma siempre el usuario
- Límite de mensajes diarios por usuario para controlar el costo de operación
- Confirmado dentro de la versión 1 con el cliente en noviembre de 2026

**⭐ Domiciliarios propios**
- Suscriptos exclusivamente a Choco Plaza e identificados
- Estado disponible / no disponible
- Reciben pedidos, aceptan o rechazan
- Ven punto de retiro y punto de entrega

**⭐ Historias de 24 horas**
- Cada negocio publica imágenes que expiran automáticamente
- Visor en el home y en el perfil del negocio
- Contador de vistas para el negocio
- Se presentan como **historias de los negocios o proveedores**, nunca como "historias del territorio": el cliente objetó que ese nombre se interpreta como relatos culturales y aleja del comercio

**⭐ Ofertas laborales**
- Los negocios alojados publican sus vacantes desde su panel
- Los usuarios las consultan en una sección propia
- Visibilidad reservada a los usuarios PRO

**⭐ Fidelización**
- Acumulación de puntos por compra pagada dentro de la plataforma
- Consulta del saldo de puntos en la cuenta del usuario

**⭐ Identidad visual**
- Fotografía real del Pacífico chocoano
- Saludo personalizado al usuario y al negocio
- Paleta y tono propios de la región

### Fase 2
- Cambios y devoluciones con flujo propio
- Campañas y cupones de promoción
- Pago en línea para hotelería y servicios profesionales
- Recomendaciones del asistente Choco basadas en el histórico de compras y ventas
- Seguimiento del domiciliario en mapa, en tiempo real
- Replicación del modelo a otros municipios del Chocó

### Fase 3
- Transporte local (puerta a puerta, mototaxis, taxis) como módulo propio
- Perfiles de instituciones públicas con redirección a sus sitios oficiales
- Evaluación de app móvil nativa, una vez validada la demanda

### Fuera de alcance de todo el proyecto
Vuelos, itinerarios de aeropuerto y estado de vuelos. Rutas y alertas fluviales. Logística multimodal o de carga por río. Pólizas y seguros de carga. Integración con instituciones vía API. Trámites públicos. Facturación electrónica DIAN. Conexión con básculas o cualquier hardware. Monitoreo de temperatura. Trazabilidad de lotes, vencimientos y mermas. Checklists operativos internos. Chatbot de respuestas automáticas en nombre de los negocios.

---

## 8. Arquitectura de Pantallas

### Comprador (mobile-first)
1. Home — buscador, categorías, negocios abiertos, historias, promociones del día
2. Categoría — listado de negocios del rubro
3. Perfil del negocio — fotos, información, horarios, catálogo
4. Producto — detalle con opciones y agregar al carrito
5. Carrito
6. Checkout — dirección, resumen y pago
7. Confirmación del pedido
8. Mis pedidos — con la línea de tiempo de estados
9. Chat
10. Asistente Choco — accesible desde cualquier pantalla
11. Ofertas laborales
12. Mi cuenta — datos, direcciones, puntos acumulados, estado de suscripción PRO

### Proveedor (panel universal, mobile y escritorio)
1. Resumen — pedidos nuevos, ventas del día, accesos rápidos
2. Pedidos — lista, detalle y cambio de estado
3. Mi catálogo — productos y servicios con unidad y opciones
4. Mi negocio — fotos, horarios, zona, datos
5. Historias de 24 horas
6. Chat
7. Ofertas laborales — publicar y administrar vacantes
8. Pagos — ventas cobradas, comisiones y liquidaciones
9. Mi plan — plan vigente y límites
10. Configuración

### Domiciliario (solo mobile)
1. Inicio — disponible / no disponible y pedidos ofrecidos
2. Detalle del pedido — punto de retiro y punto de entrega
3. Entrega en curso
4. Historial de entregas

### Administrador (solo escritorio)
1. Resumen de la plataforma — negocios activos, usuarios, transacciones, tendencias
2. Negocios — alta, verificación, plan y suscripción
3. Usuarios y domiciliarios
4. Pedidos — vista global
5. Pagos y conciliación — recaudo, comisiones y liquidaciones
6. Contenido — promociones del día e historias destacadas

---

## 9. Sistema de Diseño

Definido y aplicado en el prototipo visual. Se conserva para el desarrollo.

- **Tipografía:** Plus Jakarta Sans en todos los roles
- **Color primario:** verde esmeralda `#00b074` para acciones, estados de éxito y foco
- **Color estructural:** teal profundo del Atrato `#082f2f` para barras de navegación y encabezados
- **Acento:** ámbar `#f59e0b` para sellos de negocio verificado y alertas de estado
- **Fondo:** `#f8fafc`; superficies en blanco con borde de 1px en `#e2e8f0`
- **Radios:** 8px en botones y campos, 16px en tarjetas y modales, pill en badges
- **Altura mínima de botones y campos:** 44px
- **Grilla:** 12 columnas en escritorio con barra lateral fija de 280px; 4 columnas en móvil con navegación inferior fija

*Pendiente: unificar los valores de color del archivo de tokens con los del cuerpo de la guía, que hoy difieren en primario y secundario.*

---

## 10. Alcance y Entregables

### Entregables incluidos
- Web application mobile-first con los cuatro tipos de usuario, en cuentas separadas
- Catálogo de negocios con las cuatro categorías
- Carrito, checkout e integración con pasarela de pago
- Módulo de recaudo centralizado y liquidación a negocios
- Planes de suscripción de negocios y suscripción PRO de usuarios
- Sistema de puntos de fidelización
- Chat interno
- Asistente Choco para compradores
- Gestión de domiciliarios y flujo de entrega
- Historias de 24 horas
- Bolsa de ofertas laborales
- Panel de administración
- Diseño de interfaz con identidad visual del Pacífico chocoano

### Fuera de alcance
Lo detallado en la sección 7, más: app móvil nativa y paneles diferenciados por rubro.

### Requisitos a cargo del cliente
- **Situación fiscal y societaria habilitada para operar como recaudador.** El recaudo centralizado implica que Choco Plaza cobra y administra dinero de terceros. Es condición previa para activar el módulo de pagos en producción, y sigue sin resolverse desde que se planteó.
- Cuenta comercial habilitada con la pasarela de pago seleccionada
- Precio de cada plan, límites por plan y porcentaje de comisión
- Contenido de los negocios del piloto: fotos, descripciones y listas de precios
- Política de cancelaciones y reembolsos

### Condiciones de entrega
*[a confirmar: cantidad de rondas de revisión incluidas y si la entrega contempla capacitación o documentación de uso]*

### Honorarios y forma de pago
- Monto acordado: 950 USD
- Adelanto (50%): 425 USD — abonado
- Saldo (50%): 425 USD, contra entrega
- Mantenimiento posterior: 10 USD/mes

> **Nota de alcance:** el módulo de carrito, checkout, pasarela y liquidación, los planes de suscripción, la fidelización por puntos, la bolsa de empleo y el asistente Choco se incorporaron después de cerrada la cotización original. Corresponde revisar su impacto en el presupuesto.

> **Nota de plazo:** el plazo original era de 30 días desde el adelanto. El 8 de octubre el cliente lo liberó de forma explícita: *"no hay afán, trabajemos tranquilo, prefiero que cueste y se haga bien"*. Conviene fijar una nueva fecha por escrito.

---

## 11. Roadmap

| Etapa | Entregable | Estado |
|---|---|---|
| 1 | Relevamiento y definición de alcance | Hecho |
| 2 | Sistema de diseño | Hecho |
| 3 | Prototipo visual de la experiencia del comprador | Hecho y presentado al cliente |
| 4 | Alineación del prototipo con el alcance acordado | Pendiente |
| 5 | Prototipo de los paneles de proveedor, domiciliario y administrador | Pendiente |
| 6 | Definición de arquitectura y stack | Pendiente |
| 7 | Catálogo, perfiles de negocio y navegación | Pendiente |
| 8 | Carrito, checkout e integración de pasarela | Pendiente |
| 9 | Flujo de pedido, chat y domiciliarios | Pendiente |
| 10 | Planes, fidelización y ofertas laborales | Pendiente |
| 11 | Panel de administración, recaudo y liquidación | Pendiente |
| 12 | Historias de 24 horas | Pendiente |
| 13 | Pruebas y ajustes con el cliente | Pendiente |
| 14 | Entrega | Pendiente |

---

## 12. Estrategia de Lanzamiento del Cliente

### Relevamiento comercial
El cliente capta en paralelo los primeros negocios del piloto en Quibdó, cubriendo las cuatro categorías.

### Prueba piloto
El cliente propone un piloto gratuito de aproximadamente un mes para que los comercios y los usuarios prueben la plataforma antes de activar el cobro de suscripciones. Pidió expresamente una recomendación sobre su duración y condiciones.

*[pendiente: definir duración, cantidad de negocios, criterios de éxito y el momento de activar el cobro]*

### Carga de contenido
Cada negocio necesita fotos y catálogo cargados antes de salir a producción. El cliente contempla hacerlo con su equipo de marketing, que fotografía los productos y administra las publicaciones por cuenta de los comercios.

### Hitos posteriores a la entrega
- Seguimiento de la adopción de negocios y usuarios
- Evaluación de la fase 2 según los resultados del piloto

---

## 13. Competencia

| Competidor | Por qué no alcanza |
|---|---|
| MercadoLibre | Plataforma genérica y nacional; no resuelve la fragmentación del comercio local ni la entrega inmediata |
| Rappi | Centrado en delivery de comida; sin presencia relevante en mercados pequeños como Quibdó |
| WhatsApp y redes sociales (uso actual) | Canal informal, sin catálogo estructurado, sin cobro integrado ni trazabilidad del pedido |

Choco Plaza compite por ser la primera plataforma pensada específicamente para Quibdó, con identidad propia, cobro integrado y foco exclusivo en el comercio local.

---

## 14. Métricas Clave

### Del producto
- Negocios activos con catálogo publicado
- Usuarios registrados y usuarios activos mensuales
- Pedidos completados por semana
- Conversión de carrito a pedido pagado
- Tiempo promedio de entrega

### Del negocio del cliente
- Volumen transaccionado y comisión recaudada
- Distribución de negocios por plan
- Conversión de usuarios gratuitos a PRO
- Negocios que renuevan al terminar el período gratuito
- Retención de domiciliarios activos

---

## 15. Próximos Pasos Inmediatos

- [ ] Alinear el prototipo con el alcance de este documento antes de entregárselo al cliente para que lo navegue
- [ ] Validar con el cliente la situación fiscal y societaria para operar el recaudo centralizado
- [ ] Definir precios de los tres planes, límites por plan y porcentaje de comisión
- [ ] Proponer al cliente la estructura del piloto, que la pidió expresamente
- [ ] Revisar con el cliente el impacto del alcance incorporado en presupuesto y acordar nueva fecha de entrega
- [ ] Seleccionar la pasarela de pago y abrir la cuenta comercial
- [ ] Prototipar los paneles de proveedor, domiciliario y administrador
- [ ] Cerrar condiciones de entrega: revisiones incluidas y capacitación

---

*Documento generado como base para desarrollo. Actualizar con cada iteración del producto.*