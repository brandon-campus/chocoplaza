// Prueba rápida: las consultas del catálogo público como visitante anónimo.
// Uso: node --env-file=.env.local scripts/probar-catalogo.mjs
import { createClient } from '@supabase/supabase-js';
const sb = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const [cats, biz, prods, sts] = await Promise.all([
  sb.from('categories').select('*').order('sort'),
  sb.from('businesses').select('slug, name, category, is_open, verification').eq('verification', 'verificado'),
  sb.from('products').select('id, name, business_id, product_variants(id, is_active)').eq('is_active', true),
  sb.from('stories').select('id').eq('is_hidden', false).gt('expires_at', new Date().toISOString()),
]);
for (const [n, r] of Object.entries({ cats, biz, prods, sts })) if (r.error) console.log('ERROR', n, r.error.message);
console.log('categorías:', cats.data?.map((c) => c.slug).join(', '));
console.log('negocios verificados:', biz.data?.length, '· abiertos:', biz.data?.filter((b) => b.is_open).length);
console.log('productos activos:', prods.data?.length, '· con variantes activas:', prods.data?.filter((p) => p.product_variants.some((v) => v.is_active)).length);
console.log('historias vigentes:', sts.data?.length);
const labora = biz.data?.find((b) => b.name === 'Labora');
console.log('Labora:', labora ? `${labora.slug} · abierto=${labora.is_open}` : 'no aparece');
