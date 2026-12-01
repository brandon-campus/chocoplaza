// Datos de demostración para los paneles de negocio, domiciliario y administrador.
// Precios de planes y porcentaje de comisión: valores de ejemplo, a confirmar con el cliente.

/** Negocio con el que se entra al panel del proveedor en la demo. */
export const DEMO_BUSINESS_ID = 'carniceria-el-buen-corte';

export const COMMISSION_RATE = 0.1; // 10 % de ejemplo

export const plans = [
  {
    id: 'basico',
    name: 'Básico',
    for: 'Emprendedores que arrancan: manicuristas, peluqueros, oficios',
    productLimit: 10,
    features: ['Perfil del negocio', 'Hasta 10 productos o servicios', 'Chat con clientes', 'Historias de 24 horas'],
  },
  {
    id: 'medio',
    name: 'Medio',
    for: 'Negocios establecidos',
    productLimit: 50,
    features: ['Todo lo del Básico', 'Hasta 50 productos', 'Rotación de catálogo', 'Métricas de tu negocio'],
  },
  {
    id: 'premium',
    name: 'Premium',
    for: 'Negocios estructurados, como carnicerías o restaurantes',
    productLimit: null,
    features: ['Todo lo del Medio', 'Productos ilimitados', 'Posición destacada en el catálogo', 'Gestión publicitaria del equipo de Choco Plaza'],
  },
];
export const getPlan = (id) => plans.find((p) => p.id === id);

/** Liquidaciones del negocio de la demo. */
export const providerPayouts = [
  { id: 'L-0046', period: '3 – 9 nov', orders: 38, gross: 1186000, status: 'pendiente', date: 'Se paga el 12 nov' },
  { id: 'L-0045', period: '27 oct – 2 nov', orders: 41, gross: 1302000, status: 'pagada', date: 'Pagada el 5 nov' },
  { id: 'L-0044', period: '20 – 26 oct', orders: 35, gross: 1054000, status: 'pagada', date: 'Pagada el 29 oct' },
  { id: 'L-0043', period: '13 – 19 oct', orders: 33, gross: 998000, status: 'pagada', date: 'Pagada el 22 oct' },
];

export const providerStats = {
  salesToday: 186000,
  ordersToday: 7,
  storyViews: 312,
  profileVisits: 148,
};

export const providerStoriesInitial = [
  { id: 'ps1', caption: 'Llegó carne fresca esta mañana 🥩', time: 'Hace 1 h', views: 212, expiresIn: '23 h' },
  { id: 'ps2', caption: 'Bandeja de pulpa con 15 % de descuento', time: 'Hace 9 h', views: 100, expiresIn: '15 h' },
];

export const providerConversationsInitial = [
  {
    id: 'pc1',
    customer: 'Isabel Mena',
    unread: 0,
    messages: [
      { from: 'them', text: '¿Me pueden mandar la pulpa en bandejas de 250 g?', time: 'Ayer' },
      { from: 'me', text: 'Por ahora solo manejamos 500 g y 1 kg, pero puedes pedir dos de 500 g y te las separamos en cuatro.', time: 'Ayer' },
    ],
  },
  {
    id: 'pc2',
    customer: 'Luis Palacios',
    unread: 1,
    messages: [{ from: 'them', text: 'Buenas, el surtido para asado ¿trae chorizo de cerdo o de res?', time: '11:22 a. m.' }],
  },
  {
    id: 'pc3',
    customer: 'Carmen Rentería',
    unread: 1,
    messages: [{ from: 'them', text: '¿Pueden cortarme la pulpa en cubos para sudado?', time: '11:08 a. m.' }],
  },
];

export const providerJobsInitial = [
  { id: 'j1', title: 'Ayudante de carnicería', type: 'Tiempo completo', pay: '$1.423.500 / mes', status: 'activa', interested: 6 },
];

/** Usuarios compradores registrados (muestra). */
export const adminBuyers = [
  { id: 'isabel', name: 'Isabel Mena', phone: '300 123 4567', joined: '8 oct 2026', orders: 12, pro: false, status: 'activo' },
  { id: 'luis', name: 'Luis Palacios', phone: '311 555 0301', joined: '10 oct 2026', orders: 5, pro: true, status: 'activo' },
  { id: 'carmen', name: 'Carmen Rentería', phone: '311 555 0302', joined: '12 oct 2026', orders: 8, pro: false, status: 'activo' },
  { id: 'andres', name: 'Andrés Córdoba', phone: '311 555 0303', joined: '15 oct 2026', orders: 3, pro: false, status: 'activo' },
  { id: 'maria', name: 'María Asprilla', phone: '311 555 0304', joined: '20 oct 2026', orders: 9, pro: true, status: 'activo' },
  { id: 'jhon', name: 'Jhon Moreno', phone: '311 555 0305', joined: '22 oct 2026', orders: 4, pro: false, status: 'suspendido' },
];

/** Negocios que se registraron y esperan verificación del admin. */
export const pendingBusinesses = [
  { id: 'pend-1', name: 'Tienda Don Aurelio', category: 'comercio', sub: 'Tienda de barrio', zone: 'La Esmeralda', owner: 'Aurelio Murillo', submitted: 'Hace 1 día' },
  { id: 'pend-2', name: 'Uñas Divinas', category: 'servicios', sub: 'Belleza', zone: 'Roma', owner: 'Yesica Lozano', submitted: 'Hace 2 días' },
];

/** Liquidaciones del ciclo actual para todos los negocios (admin). */
export const adminPayoutCycle = {
  period: '3 – 9 nov 2026',
  rows: [
    { businessId: 'carniceria-el-buen-corte', orders: 38, gross: 1186000, status: 'pendiente' },
    { businessId: 'restaurante-sabor-pacifico', orders: 52, gross: 1640000, status: 'pendiente' },
    { businessId: 'panaderia-la-esquina', orders: 29, gross: 412000, status: 'pagada' },
    { businessId: 'ferreteria-el-atrato', orders: 11, gross: 538000, status: 'pendiente' },
    { businessId: 'moda-afro-quibdo', orders: 6, gross: 455000, status: 'pagada' },
    { businessId: 'fruver-dona-eulalia', orders: 14, gross: 296000, status: 'pendiente' },
  ],
  gatewayCollected: 4527000 + 150 * 4000, // ventas + domicilios (150 pedidos) cobrados por la pasarela
};

/** Pedidos completados por día, últimos 7 días (admin). */
export const ordersPerDay = [
  { day: 'Mié 5', orders: 31 },
  { day: 'Jue 6', orders: 28 },
  { day: 'Vie 7', orders: 42 },
  { day: 'Sáb 8', orders: 55 },
  { day: 'Dom 9', orders: 47 },
  { day: 'Lun 10', orders: 33 },
  { day: 'Mar 11', orders: 38 },
];

export const adminKpis = {
  activeBusinesses: 14,
  buyers: 326,
  proBuyers: 41,
  activeCouriers: 3,
  weekVolume: 4527000,
  weekCommission: 452700,
};

/** Uso del asistente Choco en la semana (admin). */
export const assistantUsage = {
  conversations: 214,
  messages: 1032,
  costUsd: 'por medir',
  topQueries: ['carne', 'almuerzo', 'electricista', 'hotel', 'pan'],
};
