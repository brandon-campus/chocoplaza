// Genera el favicon, los íconos de la app y la imagen para redes a partir de la marca.
// Uso: node scripts/generar-iconos.mjs  (escribe en public/). Correrlo solo si cambia la marca.
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const OUT = new URL('../public/', import.meta.url);
const C = { fondo: '#082f2f', verde: '#00b074', ambar: '#f59e0b', menta: '#a7f3d0' };

// Marca: una "C" verde abierta hacia la derecha con un punto ámbar (la plaza) en la abertura.
const marca = `<path d="M370.9 352.4A150 150 0 1 1 370.9 159.6" fill="none" stroke="${C.verde}" stroke-width="76" stroke-linecap="round"/><circle cx="400" cy="256" r="34" fill="${C.ambar}"/>`;

const svg = (body, { w = 512, h = 512 } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// Ícono con esquinas redondeadas (favicon, pestaña, app)
const icono = svg(`<rect width="512" height="512" rx="112" fill="${C.fondo}"/>${marca}`);
// Fondo completo: iOS y Android recortan la forma ellos mismos
const lleno = svg(`<rect width="512" height="512" fill="${C.fondo}"/>${marca}`);
// Maskable: la marca dentro de la zona segura (80 % central)
const maskable = svg(`<rect width="512" height="512" fill="${C.fondo}"/><g transform="translate(76.8 76.8) scale(0.7)">${marca}</g>`);

// Imagen para compartir en WhatsApp, Facebook, X, etc. (1200 × 630)
const og = svg(
  `<rect width="1200" height="630" fill="${C.fondo}"/>
  <circle cx="1100" cy="560" r="260" fill="${C.verde}" opacity="0.08"/>
  <circle cx="1130" cy="70" r="140" fill="${C.ambar}" opacity="0.05"/>
  <g transform="translate(90 175) scale(0.55)"><rect width="512" height="512" rx="112" fill="#0b3d3d"/>${marca}</g>
  <text x="420" y="285" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="92" font-weight="800" fill="#ffffff">Choco Plaza</text>
  <text x="422" y="355" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="40" font-weight="600" fill="${C.menta}">Los negocios de Quibdó en una sola app</text>
  <text x="422" y="420" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="30" fill="#cbd5e1">Domicilios, reservas y chat con negocios locales.</text>`,
  { w: 1200, h: 630 },
);

const png = (src, width) => new Resvg(src, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: true } }).render().asPng();
const write = (name, data) => {
  writeFileSync(new URL(name, OUT), data);
  console.log('✓', name);
};

/** .ico con PNGs adentro (lo aceptan todos los navegadores desde IE Vista). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

write('favicon.svg', icono);
// Solo la marca, sin fondo: el logo dentro de la app (.logo-mark)
write('logo-mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 60 392 392">${marca}</svg>`);
write('favicon.ico', ico([16, 32, 48].map((size) => ({ size, data: png(icono, size) }))));
write('apple-touch-icon.png', png(lleno, 180));
write('pwa-192.png', png(icono, 192));
write('pwa-512.png', png(icono, 512));
write('pwa-maskable-512.png', png(maskable, 512));
write('og-image.png', png(og, 1200));
