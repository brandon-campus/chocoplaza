// Valores por defecto de la marca, los textos y la portada, y helpers para mezclarlos con lo guardado.
import rio from '../assets/story_rio.jpg';
import turismo from '../assets/story_turismo.jpg';
import musica from '../assets/story_musica.jpg';
import sabores from '../assets/story_sabores.jpg';
import artesanias from '../assets/story_artesanias.jpg';

export const DEFAULT_CONTENT = {
  brand: { name: 'Choco Plaza', tagline: 'El marketplace de Quibdó', logoUrl: null },
  texts: {
    heroKicker: 'Quibdó, Chocó',
    heroSubtitle: '¿Qué necesitas hoy? Pide a los negocios de tu ciudad sin salir de casa.',
    searchPlaceholder: 'Carne, almuerzo, electricista…',
    chocoGreeting: 'Soy Choco. Te ayudo a encontrar negocios, productos y servicios de Quibdó, o a ver cómo va tu pedido.',
    chocoInvite: 'Hola, soy Choco. Te ayudo a encontrar negocios, productos y servicios de Quibdó. Para hablar conmigo, ingresa a tu cuenta o crea una gratis.',
    bannerJobsTitle: 'Ofertas de empleo en Quibdó',
    bannerJobsText: 'Los negocios de Choco Plaza publican sus vacantes aquí.',
    bannerSellTitle: '¿Tienes un negocio?',
    bannerSellText: 'Vende en Choco Plaza y recibe pedidos pagados. Se registra con una cuenta de negocio aparte.',
  },
  announcement: { enabled: false, text: '', linkUrl: '', linkLabel: '', startsAt: '', endsAt: '' },
};

/** Fotos de la región que se muestran mientras el admin no haya cargado las suyas. */
export const DEFAULT_SLIDES = [rio, turismo, musica, sabores, artesanias].map((src, i) => ({
  id: `default-${i}`,
  image_url: src,
  title: '',
  credit: '',
}));

/** Mezcla lo guardado sobre los valores por defecto. Un texto vacío vuelve al valor por defecto. */
export function mergeContent(saved) {
  const s = saved ?? {};
  const texts = { ...DEFAULT_CONTENT.texts };
  for (const [k, v] of Object.entries(s.texts ?? {})) if (typeof v === 'string' && v.trim()) texts[k] = v;
  return {
    brand: {
      ...DEFAULT_CONTENT.brand,
      ...Object.fromEntries(Object.entries(s.brand ?? {}).filter(([, v]) => v !== '' && v !== undefined)),
    },
    texts,
    announcement: { ...DEFAULT_CONTENT.announcement, ...(s.announcement ?? {}) },
  };
}

/** El anuncio se muestra si está activo, tiene texto y la fecha actual cae dentro de sus fechas. */
export function announcementIsLive(a, now) {
  if (!a?.enabled || !a.text?.trim()) return false;
  if (a.startsAt && now < new Date(`${a.startsAt}T00:00:00`).getTime()) return false;
  if (a.endsAt && now > new Date(`${a.endsAt}T23:59:59`).getTime()) return false;
  return true;
}
