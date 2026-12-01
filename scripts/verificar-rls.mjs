// Verifica las políticas RLS de Choco Plaza con cuentas de prueba reales.
// Uso: node --env-file=.env.local --env-file=.env.test scripts/verificar-rls.mjs
//
// .env.test (no se sube a git) necesita cuatro cuentas ya confirmadas:
//   TEST_COMPRADOR_EMAIL / TEST_COMPRADOR_PASSWORD
//   TEST_NEGOCIO_EMAIL / TEST_NEGOCIO_PASSWORD        (negocio verificado por el admin)
//   TEST_DOMICILIARIO_EMAIL / TEST_DOMICILIARIO_PASSWORD
//   TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD           (promovido con supabase/README.md)
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;
const results = [];
const check = (name, ok, detail = '') => results.push({ ok, name, detail });

const client = () => createClient(url, key, { auth: { persistSession: false } });

async function login(role) {
  const c = client();
  const email = process.env[`TEST_${role}_EMAIL`];
  const password = process.env[`TEST_${role}_PASSWORD`];
  if (!email) throw new Error(`Falta TEST_${role}_EMAIL en .env.test`);
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`${role}: ${error.message}`);
  return { c, id: data.user.id };
}

// Anónimo
const anon = client();
{
  const { data } = await anon.from('categories').select('slug');
  check('anónimo lee las 4 categorías', data?.length === 4, `${data?.length ?? 0}`);
  const { data: biz } = await anon.from('businesses').select('verification');
  check('anónimo solo ve negocios verificados', (biz ?? []).every((b) => b.verification === 'verificado'), `${biz?.length ?? 0} negocios`);
  const { data: prof } = await anon.from('profiles').select('id');
  check('anónimo no ve perfiles', (prof ?? []).length === 0);
  const { data: ord } = await anon.from('orders').select('id');
  check('anónimo no ve pedidos', (ord ?? []).length === 0);
}

const comprador = await login('COMPRADOR');
const negocio = await login('NEGOCIO');
const domiciliario = await login('DOMICILIARIO');
const admin = await login('ADMIN');

// Comprador
{
  const { data } = await comprador.c.from('profiles').select('id, role');
  check('comprador solo ve su perfil', data?.length === 1 && data[0].id === comprador.id);
  const { error } = await comprador.c.from('profiles').update({ role: 'admin' }).eq('id', comprador.id);
  check('comprador no puede volverse admin', Boolean(error), error?.message);
  const { data: jobs } = await comprador.c.from('job_posts').select('id');
  check('comprador sin PRO no ve empleos', (jobs ?? []).length === 0);
  const { error: insErr } = await comprador.c.from('products').insert({ business_id: '00000000-0000-0000-0000-000000000000', name: 'x' });
  check('comprador no crea productos', Boolean(insErr), insErr?.message);
}

// Negocio
{
  const { data: mine } = await negocio.c.from('businesses').select('id, plan').eq('owner_id', negocio.id).single();
  check('negocio ve su negocio', Boolean(mine));
  if (mine) {
    const { error } = await negocio.c.from('businesses').update({ plan: 'premium' }).eq('id', mine.id);
    check('negocio no se sube de plan solo', Boolean(error), error?.message);
    const { error: e2 } = await negocio.c.from('businesses').update({ description: 'Prueba RLS' }).eq('id', mine.id);
    check('negocio edita su descripción', !e2, e2?.message);
  }
  const { data: others, error: e3 } = await negocio.c
    .from('businesses')
    .update({ description: 'hackeado' })
    .neq('owner_id', negocio.id)
    .select('id');
  check('negocio no edita negocios ajenos', !e3 && (others ?? []).length === 0);
  const { data: profs } = await negocio.c.from('profiles').select('id');
  check('negocio solo ve su perfil', profs?.length === 1);
}

// Domiciliario
{
  const { error } = await domiciliario.c.from('couriers').update({ verification: 'verificado' }).eq('profile_id', domiciliario.id);
  check('domiciliario no se verifica solo', Boolean(error), error?.message);
  const { data: ords } = await domiciliario.c.from('orders').select('status, courier_id');
  check(
    'domiciliario solo ve pedidos ofrecidos o suyos',
    (ords ?? []).every((o) => o.courier_id === domiciliario.id || (o.status === 'listo' && !o.courier_id)),
  );
}

// Admin
{
  const { data } = await admin.c.from('profiles').select('id');
  check('admin ve todos los perfiles', (data?.length ?? 0) >= 4, `${data?.length ?? 0}`);
  const { data: biz } = await admin.c.from('businesses').select('id');
  check('admin ve todos los negocios', (biz?.length ?? 0) >= 1);
}

for (const r of results) console.log(`${r.ok ? '✔' : '✘'} ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} verificaciones fallaron` : '\nTodas las verificaciones pasaron');
process.exit(failed ? 1 : 0);
