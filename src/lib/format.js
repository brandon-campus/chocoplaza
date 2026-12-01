const copFormatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

/** Formatea un valor en pesos colombianos: 12000 -> "$12.000" */
export function money(value) {
  return '$' + copFormatter.format(value);
}

/** URL de una foto de Unsplash recortada y en formato liviano (WebP/AVIF cuando el navegador lo soporta). */
export function unsplash(id, w = 600, h = 400) {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`;
}

/** Saludo según la hora del día. */
export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Minúsculas y sin tildes, para búsquedas tolerantes. */
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
