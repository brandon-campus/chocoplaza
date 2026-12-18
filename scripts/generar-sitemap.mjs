// Genera public/sitemap.xml antes de cada build (npm run build → prebuild) con las páginas públicas:
// inicio, categorías, negocios verificados y sus productos activos. Lee el catálogo público de Supabase
// con la clave anónima (la misma que usa la app). Si no hay conexión, deja solo las páginas fijas.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// En local las variables están en .env.local; en Vercel ya vienen en el entorno.
const envFile = new URL('../.env.local', import.meta.url);
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const SITE = (process.env.VITE_SITE_URL || 'https://choco-plaza.vercel.app').replace(/\/$/, '');
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const KEY = process.env.VITE_SUPABASE_ANON_KEY;
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: '/', priority: '1.0', changefreq: 'daily' },
  { loc: '/buscar', priority: '0.6', changefreq: 'daily' },
  { loc: '/registro', priority: '0.4', changefreq: 'monthly' },
];

async function get(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

try {
  if (!SUPABASE_URL || !KEY) throw new Error('faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY');
  const [cats, biz, prods] = await Promise.all([
    get('categories?select=slug&order=sort'),
    get('businesses?select=id,slug,updated_at&verification=eq.verificado'),
    get('products?select=id,business_id,updated_at&is_active=eq.true'),
  ]);
  const visible = new Set(biz.map((b) => b.id));
  cats.forEach((c) => urls.push({ loc: `/categoria/${c.slug}`, priority: '0.8', changefreq: 'daily' }));
  biz.forEach((b) => urls.push({ loc: `/negocio/${b.slug}`, priority: '0.7', changefreq: 'weekly', lastmod: b.updated_at }));
  prods
    .filter((p) => visible.has(p.business_id))
    .forEach((p) => urls.push({ loc: `/producto/${p.id}`, priority: '0.5', changefreq: 'weekly', lastmod: p.updated_at }));
  console.log(`sitemap: ${cats.length} categorías, ${biz.length} negocios, ${prods.length} productos`);
} catch (e) {
  console.warn(`sitemap: solo páginas fijas (${e.message})`);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${SITE}${u.loc}</loc><lastmod>${(u.lastmod ?? today).slice(0, 10)}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
writeFileSync(
  new URL('../public/robots.txt', import.meta.url),
  `# Choco Plaza
User-agent: *
Allow: /
Disallow: /proveedor
Disallow: /domiciliario
Disallow: /admin
Disallow: /carrito
Disallow: /checkout
Disallow: /pedido-confirmado
Disallow: /pedidos
Disallow: /chat
Disallow: /cuenta
Disallow: /empleos
Disallow: /ingresar
Disallow: /recuperar
Disallow: /nueva-clave
Disallow: /demo
Disallow: /buscar?q=

Sitemap: ${SITE}/sitemap.xml
`,
);
