// Datos de demostración para el prototipo. En la fase 3 se reemplazan por Supabase.
// Las fotos son de referencia hasta tener las de los negocios reales del piloto.
import { unsplash } from '../lib/format';
import imgSabores from '../assets/story_sabores.jpg';
import imgModa from '../assets/story_moda.jpg';
import imgArtesanias from '../assets/story_artesanias.jpg';
import imgEmprendedores from '../assets/story_emprendedores.jpg';

const P = {
  carnes: '1607623814075-e51df1bdc82f',
  churrasco: '1551028150-64b9f398f678',
  pulpa: '1603048297172-c92544798d5a',
  ferreteria: '1581783898377-1c85bf937427',
  barberia: '1503951914875-452162b0f3f1',
  salon: '1560066984-138dadb4c035',
  cabello: '1522337360788-8b13dee7a37e',
  hotelPiscina: '1566073771259-6a8506099945',
  hotelHabitacion: '1611892440504-42a792e24d32',
  hostalHabitacion: '1582719478250-c89cae4dc85b',
  torta: '1534766555764-ce878a5e3a2b',
  mercado: '1542838132-92c53300491e',
  restaurante: '1517248135467-4c7edcad34c4',
  plomeria: '1585704032915-c3400ca199e7',
  pan: '1509440159596-0249088772ff',
  ropa: '1441986300917-64674bd600d8',
  frutas: '1610832958506-aa56368176cf',
  electricista: '1621905251189-08b45d6a269e',
  contabilidad: '1554224155-6726b3ff858f',
  platos: '1504674900247-0877df9cc836',
  bowl: '1512621776951-a57141f2eefd',
  ensalada: '1546069901-ba9599a7e63c',
  isabel: '1531123897727-8f129e1688ce',
};

/** Las cuatro categorías de primer nivel (documento maestro §5.7). */
export const categories = [
  {
    slug: 'alimentacion',
    name: 'Alimentación',
    description: 'Carnicerías, restaurantes, tiendas de barrio y todo lo que se come',
    icon: 'utensils',
    tone: 'emerald',
    checkout: true,
  },
  {
    slug: 'comercio',
    name: 'Comercio general',
    description: 'Ferretería, ropa, calzado, belleza y hogar',
    icon: 'store',
    tone: 'amber',
    checkout: true,
  },
  {
    slug: 'hoteleria',
    name: 'Hotelería',
    description: 'Hoteles, hostales y hospedajes',
    icon: 'bed',
    tone: 'teal',
    checkout: false,
  },
  {
    slug: 'servicios',
    name: 'Servicios profesionales',
    description: 'Abogados, contadores, oficios y servicios a domicilio',
    icon: 'wrench',
    tone: 'sky',
    checkout: false,
  },
];

export const PLAN_RANK = { premium: 0, medio: 1, basico: 2 };

export const businesses = [
  // Alimentación
  {
    id: 'carniceria-el-buen-corte',
    name: 'Carnicería El Buen Corte',
    category: 'alimentacion',
    sub: 'Carnicería',
    plan: 'premium',
    verified: true,
    open: true,
    hours: 'Lun a sáb · 6:00 a. m. – 6:00 p. m.',
    zone: 'Barrio Roma',
    address: 'Cra. 5 # 24-18, Barrio Roma',
    phone: '314 555 0101',
    delivery: '30–45 min',
    cover: unsplash(P.carnes, 1200, 600),
    description:
      'Carne de res, cerdo y pollo fresca todos los días. Todo empacado en bandejas de peso y precio fijo, listo para tu cocina.',
  },
  {
    id: 'restaurante-sabor-pacifico',
    name: 'Restaurante Sabor Pacífico',
    category: 'alimentacion',
    sub: 'Restaurante',
    plan: 'premium',
    verified: true,
    open: true,
    hours: 'Todos los días · 11:00 a. m. – 9:00 p. m.',
    zone: 'Centro',
    address: 'Calle 26 # 4-12, Centro',
    phone: '314 555 0102',
    delivery: '35–50 min',
    cover: imgSabores,
    description:
      'Comida del Pacífico hecha en casa: pescado frito, encocados, arroz con coco y almuerzo ejecutivo de lunes a sábado.',
  },
  {
    id: 'panaderia-la-esquina',
    name: 'Panadería La Esquina',
    category: 'alimentacion',
    sub: 'Panadería',
    plan: 'medio',
    verified: true,
    open: true,
    hours: 'Todos los días · 5:30 a. m. – 8:00 p. m.',
    zone: 'Pandeyuca',
    address: 'Calle 31 # 8-40, Pandeyuca',
    phone: '314 555 0103',
    delivery: '25–35 min',
    cover: unsplash(P.pan, 1200, 600),
    description: 'Pan del día, tortas y pandebono recién salidos del horno.',
  },
  {
    id: 'fruver-dona-eulalia',
    name: 'Fruver Doña Eulalia',
    category: 'alimentacion',
    sub: 'Mercado y frutas',
    plan: 'basico',
    verified: false,
    open: false,
    hours: 'Lun a sáb · 7:00 a. m. – 1:00 p. m.',
    zone: 'Niño Jesús',
    address: 'Cra. 2 # 18-05, Niño Jesús',
    phone: '314 555 0104',
    delivery: '30–45 min',
    cover: unsplash(P.mercado, 1200, 600),
    description: 'Frutas, verduras y plátano frescos para el mercado de la semana.',
  },
  // Comercio general
  {
    id: 'ferreteria-el-atrato',
    name: 'Ferretería El Atrato',
    category: 'comercio',
    sub: 'Ferretería',
    plan: 'medio',
    verified: true,
    open: true,
    hours: 'Lun a sáb · 7:30 a. m. – 6:00 p. m.',
    zone: 'Centro',
    address: 'Cra. 1 # 22-30, Centro',
    phone: '314 555 0105',
    delivery: '40–60 min',
    cover: unsplash(P.ferreteria, 1200, 600),
    description: 'Herramientas, material eléctrico y de plomería para el arreglo de la casa.',
  },
  {
    id: 'moda-afro-quibdo',
    name: 'Moda Afro Quibdó',
    category: 'comercio',
    sub: 'Ropa',
    plan: 'basico',
    verified: true,
    open: true,
    hours: 'Lun a sáb · 9:00 a. m. – 7:00 p. m.',
    zone: 'Centro',
    address: 'Calle 25 # 3-50, Centro',
    phone: '314 555 0106',
    delivery: '45–60 min',
    cover: unsplash(P.ropa, 1200, 600),
    description: 'Ropa con estampados afro hecha por diseñadoras de Quibdó.',
  },
  {
    id: 'artesanias-del-choco',
    name: 'Artesanías del Chocó',
    category: 'comercio',
    sub: 'Artesanías',
    plan: 'basico',
    verified: false,
    open: true,
    hours: 'Lun a vie · 9:00 a. m. – 5:00 p. m.',
    zone: 'Alameda Reyes',
    address: 'Cra. 3 # 30-12, Alameda Reyes',
    phone: '314 555 0107',
    delivery: '45–60 min',
    cover: imgArtesanias,
    description: 'Canastos, tallas y bisutería hechos a mano por artesanos de la región.',
  },
  // Hotelería
  {
    id: 'hotel-rio-atrato',
    name: 'Hotel Río Atrato',
    category: 'hoteleria',
    sub: 'Hotel',
    plan: 'premium',
    verified: true,
    open: true,
    hours: 'Recepción 24 horas',
    zone: 'Centro',
    address: 'Malecón, Calle 24 # 1-10',
    phone: '314 555 0108',
    cover: unsplash(P.hotelPiscina, 1200, 600),
    description: 'Habitaciones con aire acondicionado, piscina y desayuno incluido, a una cuadra del malecón.',
  },
  {
    id: 'hostal-casa-pacifico',
    name: 'Hostal Casa Pacífico',
    category: 'hoteleria',
    sub: 'Hostal',
    plan: 'basico',
    verified: true,
    open: true,
    hours: 'Recepción 7:00 a. m. – 10:00 p. m.',
    zone: 'Cristo Rey',
    address: 'Calle 20 # 6-33, Cristo Rey',
    phone: '314 555 0109',
    cover: unsplash(P.hostalHabitacion, 1200, 600),
    description: 'Hospedaje sencillo y tranquilo, ideal para viajes de trabajo.',
  },
  // Servicios profesionales
  {
    id: 'electricista-jhon-mosquera',
    name: 'Jhon Mosquera · Electricista',
    category: 'servicios',
    sub: 'Electricista',
    plan: 'medio',
    verified: true,
    open: true,
    hours: 'Lun a sáb · 7:00 a. m. – 6:00 p. m.',
    zone: 'Toda la ciudad',
    address: 'Atiende a domicilio',
    phone: '314 555 0110',
    cover: unsplash(P.electricista, 1200, 600),
    description: 'Instalaciones, revisiones y arreglos eléctricos en casas y locales. Más de 10 años de experiencia.',
  },
  {
    id: 'plomeria-rapida',
    name: 'Plomería Rápida',
    category: 'servicios',
    sub: 'Plomería',
    plan: 'basico',
    verified: false,
    open: true,
    hours: 'Todos los días · 7:00 a. m. – 8:00 p. m.',
    zone: 'Toda la ciudad',
    address: 'Atiende a domicilio',
    phone: '314 555 0111',
    cover: unsplash(P.plomeria, 1200, 600),
    description: 'Fugas, destapes e instalación de grifería.',
  },
  {
    id: 'salon-afro-estilo',
    name: 'Salón Afro Estilo',
    category: 'servicios',
    sub: 'Belleza',
    plan: 'medio',
    verified: true,
    open: true,
    hours: 'Mar a dom · 9:00 a. m. – 7:00 p. m.',
    zone: 'Medrano',
    address: 'Calle 28 # 9-21, Medrano',
    phone: '314 555 0112',
    cover: unsplash(P.salon, 1200, 600),
    description: 'Trenzas, peinados afro, cepillados y manicure.',
  },
  {
    id: 'barberia-el-parche',
    name: 'Barbería El Parche',
    category: 'servicios',
    sub: 'Barbería',
    plan: 'basico',
    verified: false,
    open: false,
    hours: 'Lun a sáb · 10:00 a. m. – 8:00 p. m.',
    zone: 'Kennedy',
    address: 'Cra. 7 # 15-02, Kennedy',
    phone: '314 555 0113',
    cover: unsplash(P.barberia, 1200, 600),
    description: 'Cortes, barba y diseños.',
  },
  {
    id: 'contadora-yuliana-palacios',
    name: 'Yuliana Palacios · Contadora',
    category: 'servicios',
    sub: 'Asesoría contable',
    plan: 'basico',
    verified: true,
    open: true,
    hours: 'Lun a vie · 8:00 a. m. – 5:00 p. m.',
    zone: 'Centro',
    address: 'Calle 27 # 5-08, oficina 203',
    phone: '314 555 0114',
    cover: unsplash(P.contabilidad, 1200, 600),
    description: 'Declaración de renta, contabilidad para negocios pequeños y trámites ante la DIAN.',
  },
];

/**
 * Productos y servicios. Cada uno tiene una sola opción configurable por el negocio
 * (optionName) y variantes con precio cerrado (documento maestro §5.2 y §5.3).
 */
export const products = [
  // Carnicería
  {
    id: 'p-pulpa-res',
    businessId: 'carniceria-el-buen-corte',
    name: 'Bandeja de pulpa de res',
    description: 'Pulpa de res fresca, sin grasa, lista para asar o guisar.',
    image: unsplash(P.pulpa, 800, 600),
    optionName: 'Presentación',
    variants: [
      { id: '500g', label: '500 g', price: 14000, oldPrice: 16500 },
      { id: '1kg', label: '1 kg', price: 27000 },
    ],
  },
  {
    id: 'p-churrasco',
    businessId: 'carniceria-el-buen-corte',
    name: 'Bandeja de churrasco',
    description: 'Corte grueso de res para la parrilla.',
    image: unsplash(P.churrasco, 800, 600),
    optionName: 'Tipo de corte',
    variants: [
      { id: 'grueso', label: 'Grueso · 500 g', price: 19000 },
      { id: 'delgado', label: 'Delgado · 500 g', price: 19000 },
    ],
  },
  {
    id: 'p-surtido-asado',
    businessId: 'carniceria-el-buen-corte',
    name: 'Surtido para asado',
    description: 'Res, cerdo, chorizo y costilla para 4 personas.',
    image: unsplash(P.carnes, 800, 600),
    optionName: 'Presentación',
    variants: [{ id: '4p', label: 'Para 4 personas · 1,5 kg', price: 52000 }],
  },
  // Restaurante
  {
    id: 'p-almuerzo-ejecutivo',
    businessId: 'restaurante-sabor-pacifico',
    name: 'Almuerzo ejecutivo',
    description: 'Sopa del día, arroz, proteína, ensalada, tajadas y jugo natural.',
    image: unsplash(P.platos, 800, 600),
    optionName: 'Proteína',
    variants: [
      { id: 'pollo', label: 'Pollo', price: 15000, oldPrice: 18000 },
      { id: 'res', label: 'Res', price: 15000, oldPrice: 18000 },
      { id: 'pescado', label: 'Pescado', price: 17000, oldPrice: 20000 },
    ],
  },
  {
    id: 'p-pescado-frito',
    businessId: 'restaurante-sabor-pacifico',
    name: 'Pescado frito con patacón',
    description: 'Pescado entero frito con patacón, arroz con coco y ensalada.',
    image: imgSabores,
    optionName: 'Presentación',
    variants: [{ id: 'plato', label: 'Plato completo', price: 28000 }],
  },
  {
    id: 'p-bowl-saludable',
    businessId: 'restaurante-sabor-pacifico',
    name: 'Almuerzo saludable',
    description: 'Ensalada fresca con proteína a la plancha y aguacate.',
    image: unsplash(P.ensalada, 800, 600),
    optionName: 'Presentación',
    variants: [{ id: 'plato', label: 'Plato', price: 18000 }],
  },
  // Panadería
  {
    id: 'p-pan-dia',
    businessId: 'panaderia-la-esquina',
    name: 'Pan del día',
    description: 'Pan blanco o integral recién horneado.',
    image: unsplash(P.pan, 800, 600),
    optionName: 'Presentación',
    variants: [
      { id: 'x6', label: 'Paquete x6', price: 6000 },
      { id: 'x12', label: 'Paquete x12', price: 11000, oldPrice: 12000 },
    ],
  },
  {
    id: 'p-torta',
    businessId: 'panaderia-la-esquina',
    name: 'Torta de chocolate',
    description: 'Torta húmeda de chocolate.',
    image: unsplash(P.torta, 800, 600),
    optionName: 'Presentación',
    variants: [
      { id: 'porcion', label: 'Porción', price: 5000 },
      { id: 'entera', label: 'Entera · 10 porciones', price: 45000 },
    ],
  },
  // Fruver
  {
    id: 'p-canasta-frutas',
    businessId: 'fruver-dona-eulalia',
    name: 'Canasta de frutas de la semana',
    description: 'Selección de frutas de temporada.',
    image: unsplash(P.frutas, 800, 600),
    optionName: 'Presentación',
    variants: [{ id: 'mediana', label: 'Mediana', price: 25000 }],
  },
  {
    id: 'p-verduras-picadas',
    businessId: 'fruver-dona-eulalia',
    name: 'Bandeja de verduras picadas',
    description: 'Verduras frescas lavadas y picadas, listas para cocinar.',
    image: unsplash(P.bowl, 800, 600),
    optionName: 'Presentación',
    variants: [{ id: 'bandeja', label: 'Bandeja 1 kg', price: 8000 }],
  },
  // Ferretería
  {
    id: 'p-kit-herramientas',
    businessId: 'ferreteria-el-atrato',
    name: 'Kit de herramientas básicas',
    description: 'Martillo, destornilladores, alicate, cinta métrica y puntillas.',
    image: unsplash(P.ferreteria, 800, 600),
    optionName: 'Presentación',
    variants: [{ id: 'kit', label: 'Kit completo', price: 85000, oldPrice: 98000 }],
  },
  {
    id: 'p-bombillo',
    businessId: 'ferreteria-el-atrato',
    name: 'Bombillo LED',
    description: 'Luz blanca, bajo consumo.',
    image: unsplash(P.electricista, 800, 600),
    optionName: 'Potencia',
    variants: [
      { id: '9w', label: '9 W', price: 7000 },
      { id: '12w', label: '12 W', price: 9000 },
    ],
  },
  // Moda
  {
    id: 'p-camisa-estampada',
    businessId: 'moda-afro-quibdo',
    name: 'Camisa estampada',
    description: 'Algodón fresco con estampado afro.',
    image: imgModa,
    optionName: 'Talla',
    variants: [
      { id: 's', label: 'S', price: 65000 },
      { id: 'm', label: 'M', price: 65000 },
      { id: 'l', label: 'L', price: 65000 },
    ],
  },
  {
    id: 'p-vestido',
    businessId: 'moda-afro-quibdo',
    name: 'Vestido largo',
    description: 'Vestido largo en tela estampada.',
    image: unsplash(P.ropa, 800, 600),
    optionName: 'Talla',
    variants: [
      { id: 's', label: 'S', price: 120000 },
      { id: 'm', label: 'M', price: 120000 },
    ],
  },
  // Artesanías
  {
    id: 'p-canasto',
    businessId: 'artesanias-del-choco',
    name: 'Canasto tejido a mano',
    description: 'Canasto en fibra natural, tejido por artesanas de la región.',
    image: imgArtesanias,
    optionName: 'Tamaño',
    variants: [
      { id: 'pequeno', label: 'Pequeño', price: 45000 },
      { id: 'mediano', label: 'Mediano', price: 90000 },
    ],
  },
  // Hotelería (solicitud por chat)
  {
    id: 'p-hab-sencilla',
    businessId: 'hotel-rio-atrato',
    name: 'Habitación sencilla',
    description: 'Cama doble, aire acondicionado, wifi y desayuno.',
    image: unsplash(P.hotelHabitacion, 800, 600),
    unit: 'noche',
    price: 120000,
  },
  {
    id: 'p-hab-doble',
    businessId: 'hotel-rio-atrato',
    name: 'Habitación doble',
    description: 'Dos camas, aire acondicionado, wifi y desayuno para dos.',
    image: unsplash(P.hostalHabitacion, 800, 600),
    unit: 'noche',
    price: 180000,
  },
  {
    id: 'p-hab-estandar',
    businessId: 'hostal-casa-pacifico',
    name: 'Habitación estándar',
    description: 'Cama doble, ventilador y baño privado.',
    image: unsplash(P.hostalHabitacion, 800, 600),
    unit: 'noche',
    price: 80000,
  },
  // Servicios (solicitud por chat)
  {
    id: 'p-revision-electrica',
    businessId: 'electricista-jhon-mosquera',
    name: 'Revisión eléctrica',
    description: 'Visita para diagnosticar fallas eléctricas en tu casa o local.',
    image: unsplash(P.electricista, 800, 600),
    unit: 'visita',
    price: 50000,
    from: true,
  },
  {
    id: 'p-instalacion-toma',
    businessId: 'electricista-jhon-mosquera',
    name: 'Instalación de tomacorriente',
    description: 'Instalación de toma o interruptor, material aparte.',
    image: unsplash(P.electricista, 800, 600),
    unit: 'trabajo',
    price: 35000,
  },
  {
    id: 'p-fuga',
    businessId: 'plomeria-rapida',
    name: 'Reparación de fuga',
    description: 'Arreglo de fugas en lavamanos, sanitario o ducha.',
    image: unsplash(P.plomeria, 800, 600),
    unit: 'trabajo',
    price: 45000,
    from: true,
  },
  {
    id: 'p-trenzas',
    businessId: 'salon-afro-estilo',
    name: 'Trenzas',
    description: 'Trenzas africanas, cosidas o con extensiones.',
    image: unsplash(P.cabello, 800, 600),
    unit: 'trabajo',
    price: 60000,
    from: true,
  },
  {
    id: 'p-cepillado',
    businessId: 'salon-afro-estilo',
    name: 'Cepillado',
    description: 'Lavado y cepillado.',
    image: unsplash(P.salon, 800, 600),
    unit: 'trabajo',
    price: 25000,
  },
  {
    id: 'p-corte',
    businessId: 'barberia-el-parche',
    name: 'Corte de cabello',
    description: 'Corte clásico o degradado.',
    image: unsplash(P.barberia, 800, 600),
    unit: 'trabajo',
    price: 15000,
  },
  {
    id: 'p-renta',
    businessId: 'contadora-yuliana-palacios',
    name: 'Declaración de renta',
    description: 'Preparación y presentación de la declaración de renta de persona natural.',
    image: unsplash(P.contabilidad, 800, 600),
    unit: 'trabajo',
    price: 150000,
    from: true,
  },
];

/** Historias de 24 horas de los negocios (nunca "del territorio"). */
export const stories = [
  { id: 's1', businessId: 'carniceria-el-buen-corte', image: unsplash(P.carnes, 720, 1280), caption: 'Llegó carne fresca esta mañana 🥩', time: 'Hace 1 h' },
  { id: 's2', businessId: 'panaderia-la-esquina', image: unsplash(P.pan, 720, 1280), caption: 'Pan recién salido del horno', time: 'Hace 2 h' },
  { id: 's3', businessId: 'restaurante-sabor-pacifico', image: imgSabores, caption: 'Hoy hay encocado de pescado en el almuerzo', time: 'Hace 3 h' },
  { id: 's4', businessId: 'moda-afro-quibdo', image: imgModa, caption: 'Nueva colección de camisas estampadas', time: 'Hace 5 h' },
  { id: 's5', businessId: 'salon-afro-estilo', image: unsplash(P.cabello, 720, 1280), caption: 'Quedan citas para trenzas este sábado', time: 'Hace 6 h' },
  { id: 's6', businessId: 'ferreteria-el-atrato', image: unsplash(P.ferreteria, 720, 1280), caption: 'Kit de herramientas con descuento', time: 'Hace 8 h' },
  { id: 's7', businessId: 'artesanias-del-choco', image: imgArtesanias, caption: 'Canastos nuevos tejidos esta semana', time: 'Hace 10 h' },
];

export const jobs = [
  { id: 'j1', businessId: 'carniceria-el-buen-corte', title: 'Ayudante de carnicería', type: 'Tiempo completo', pay: '$1.423.500 / mes', posted: 'Hace 2 días', description: 'Atención en mostrador, empaque de bandejas y limpieza del local.' },
  { id: 'j2', businessId: 'restaurante-sabor-pacifico', title: 'Mesero o mesera', type: 'Medio tiempo', pay: '$45.000 / turno', posted: 'Hace 3 días', description: 'Turno de almuerzo de lunes a sábado.' },
  { id: 'j3', businessId: 'hotel-rio-atrato', title: 'Recepcionista', type: 'Tiempo completo', pay: '$1.600.000 / mes', posted: 'Hace 1 semana', description: 'Turnos rotativos. Se valora experiencia en atención al cliente.' },
  { id: 'j4', businessId: 'moda-afro-quibdo', title: 'Vendedor o vendedora', type: 'Tiempo completo', pay: '$1.423.500 / mes + comisión', posted: 'Hace 1 semana', description: 'Atención en tienda y manejo de redes sociales.' },
];

export const currentUser = {
  id: 'isabel',
  firstName: 'Isabel',
  fullName: 'Isabel Mena',
  phone: '300 123 4567',
  email: 'isabel.mena@correo.com',
  avatar: unsplash(P.isabel, 200, 200),
  points: 1240,
  addresses: [
    { id: 'casa', label: 'Casa', line: 'Cra. 4 # 25-30, Barrio Roma', reference: 'Casa azul, segundo piso' },
    { id: 'trabajo', label: 'Trabajo', line: 'Calle 26 # 3-15, Centro', reference: 'Edificio Atrato, oficina 4' },
  ],
};

export const ORDER_STEPS = [
  { key: 'pagado', label: 'Pago aprobado' },
  { key: 'en_preparacion', label: 'El negocio prepara tu pedido' },
  { key: 'listo', label: 'Listo para recoger' },
  { key: 'asignado', label: 'Domiciliario asignado' },
  { key: 'en_camino', label: 'En camino' },
  { key: 'entregado', label: 'Entregado' },
];

export const DELIVERY_FEE = 4000; // A confirmar con el cliente (plan §4)

export const STATUS_LABELS = {
  pagado: 'Pago aprobado',
  en_preparacion: 'En preparación',
  listo: 'Listo para recoger',
  asignado: 'Domiciliario asignado',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado y reembolsado',
};

/** Domiciliario de la demo: es quien usa el prototipo del rol domiciliario. */
export const DEMO_COURIER_ID = 'wilmer';

export const couriers = [
  { id: 'wilmer', name: 'Wilmer Rentería', phone: '312 555 0201', vehicle: 'Moto · placa XYZ 12F', avatar: imgEmprendedores, verified: true },
  { id: 'yeison', name: 'Yeison Mosquera', phone: '312 555 0202', vehicle: 'Moto · placa ABC 34G', verified: true },
  { id: 'katherine', name: 'Katherine Valencia', phone: '312 555 0203', vehicle: 'Bicicleta', verified: true },
  { id: 'deiver', name: 'Deiver Hinestroza', phone: '312 555 0204', vehicle: 'Moto · placa QWE 56H', verified: false },
];
export const getCourier = (id) => couriers.find((c) => c.id === id);

const ISABEL = { id: 'isabel', name: 'Isabel Mena', phone: '300 123 4567' };
const CASA = { label: 'Casa', line: 'Cra. 4 # 25-30, Barrio Roma', reference: 'Casa azul, segundo piso' };
const TRABAJO = { label: 'Trabajo', line: 'Calle 26 # 3-15, Centro', reference: 'Edificio Atrato, oficina 4' };

export const initialOrders = [
  // Pedidos de Isabel (la compradora de la demo)
  {
    id: 'CP-1042',
    businessId: 'carniceria-el-buen-corte',
    customer: ISABEL,
    createdAt: 'Hoy, 10:42 a. m.',
    status: 'en_camino',
    items: [
      { productId: 'p-pulpa-res', variantId: '500g', qty: 2, price: 14000 },
      { productId: 'p-churrasco', variantId: 'grueso', qty: 1, price: 19000 },
    ],
    deliveryFee: DELIVERY_FEE,
    address: CASA,
    method: 'Nequi',
    courierId: 'wilmer',
  },
  {
    id: 'CP-1037',
    businessId: 'restaurante-sabor-pacifico',
    customer: ISABEL,
    createdAt: 'Ayer, 12:15 p. m.',
    status: 'entregado',
    items: [{ productId: 'p-almuerzo-ejecutivo', variantId: 'pescado', qty: 2, price: 17000 }],
    deliveryFee: DELIVERY_FEE,
    address: TRABAJO,
    method: 'PSE',
    courierId: 'yeison',
  },
  // Pedidos de otros compradores (para los paneles de negocio, domiciliario y admin)
  {
    id: 'CP-1045',
    businessId: 'carniceria-el-buen-corte',
    customer: { id: 'luis', name: 'Luis Palacios', phone: '311 555 0301' },
    createdAt: 'Hoy, 11:20 a. m.',
    status: 'pagado',
    items: [{ productId: 'p-surtido-asado', variantId: '4p', qty: 1, price: 52000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Casa', line: 'Calle 31 # 6-14, Pandeyuca', reference: 'Frente a la tienda' },
    method: 'PSE',
  },
  {
    id: 'CP-1044',
    businessId: 'carniceria-el-buen-corte',
    customer: { id: 'carmen', name: 'Carmen Rentería', phone: '311 555 0302' },
    createdAt: 'Hoy, 11:05 a. m.',
    status: 'en_preparacion',
    items: [{ productId: 'p-pulpa-res', variantId: '1kg', qty: 1, price: 27000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Casa', line: 'Cra. 8 # 19-40, Niño Jesús', reference: 'Portón verde' },
    method: 'Daviplata',
  },
  {
    id: 'CP-1043',
    businessId: 'panaderia-la-esquina',
    customer: { id: 'andres', name: 'Andrés Córdoba', phone: '311 555 0303' },
    createdAt: 'Hoy, 10:58 a. m.',
    status: 'listo',
    items: [{ productId: 'p-pan-dia', variantId: 'x12', qty: 1, price: 11000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Casa', line: 'Calle 20 # 4-22, Cristo Rey', reference: 'Segundo piso' },
    method: 'Nequi',
  },
  {
    id: 'CP-1041',
    businessId: 'restaurante-sabor-pacifico',
    customer: { id: 'maria', name: 'María Asprilla', phone: '311 555 0304' },
    createdAt: 'Hoy, 10:30 a. m.',
    status: 'listo',
    items: [{ productId: 'p-pescado-frito', variantId: 'plato', qty: 2, price: 28000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Oficina', line: 'Calle 27 # 5-08, Centro', reference: 'Oficina 203' },
    method: 'Tarjeta',
  },
  {
    id: 'CP-1035',
    businessId: 'carniceria-el-buen-corte',
    customer: { id: 'jhon', name: 'Jhon Moreno', phone: '311 555 0305' },
    createdAt: 'Ayer, 5:40 p. m.',
    status: 'entregado',
    items: [{ productId: 'p-churrasco', variantId: 'delgado', qty: 2, price: 19000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Casa', line: 'Cra. 2 # 18-05, Medrano', reference: '' },
    method: 'Nequi',
    courierId: 'wilmer',
  },
  {
    id: 'CP-1031',
    businessId: 'ferreteria-el-atrato',
    customer: { id: 'rosa', name: 'Rosa Perea', phone: '311 555 0306' },
    createdAt: 'Ayer, 3:10 p. m.',
    status: 'entregado',
    items: [{ productId: 'p-bombillo', variantId: '9w', qty: 4, price: 7000 }],
    deliveryFee: DELIVERY_FEE,
    address: { label: 'Casa', line: 'Calle 25 # 7-30, Kennedy', reference: '' },
    method: 'PSE',
    courierId: 'wilmer',
  },
];

export const initialConversations = [
  {
    id: 'c1',
    businessId: 'hotel-rio-atrato',
    unread: 1,
    messages: [
      { from: 'me', text: 'Hola, ¿tienen habitación doble para el viernes y el sábado?', time: '9:12 a. m.' },
      { from: 'them', text: 'Hola Isabel, sí tenemos. Son $180.000 por noche con desayuno para dos. ¿Te la reservo?', time: '9:20 a. m.' },
    ],
  },
  {
    id: 'c2',
    businessId: 'carniceria-el-buen-corte',
    unread: 0,
    messages: [
      { from: 'me', text: '¿Me pueden mandar la pulpa en bandejas de 250 g?', time: 'Ayer' },
      { from: 'them', text: 'Por ahora solo manejamos 500 g y 1 kg, pero puedes pedir dos de 500 g y te las separamos en cuatro.', time: 'Ayer' },
    ],
  },
  {
    id: 'c3',
    businessId: 'salon-afro-estilo',
    unread: 0,
    messages: [
      { from: 'me', text: 'Quiero una cita para trenzas el sábado en la mañana.', time: 'Lun' },
      { from: 'them', text: 'Te puedo atender a las 9:00 a. m. ¿Te sirve?', time: 'Lun' },
      { from: 'me', text: 'Perfecto, allá estaré.', time: 'Lun' },
    ],
  },
];

// Utilidades de consulta
export const getBusiness = (id) => businesses.find((b) => b.id === id);
export const getProduct = (id) => products.find((p) => p.id === id);
export const getCategory = (slug) => categories.find((c) => c.slug === slug);
export const productsOf = (businessId) => products.filter((p) => p.businessId === businessId);
export const isRequestOnly = (business) => !getCategory(business.category).checkout;
export const sortByPlan = (list) =>
  [...list].sort((a, b) => PLAN_RANK[a.plan] - PLAN_RANK[b.plan] || Number(b.open) - Number(a.open));
export const minPrice = (product) =>
  product.variants ? Math.min(...product.variants.map((v) => v.price)) : product.price;
