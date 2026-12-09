// Acceso a Supabase del panel del negocio y traducción de filas a la forma que usa la interfaz.
import { supabase } from '../../lib/supabase';

const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v));

export function toBusiness(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    hours: row.hours,
    address: row.address,
    zone: row.zone,
    phone: row.phone,
    cover: row.cover_url,
    plan: row.plan,
    open: row.is_open,
    category: row.category,
    sub: row.subcategory,
    saleUnit: row.sale_unit,
    delivery: row.delivery_time,
    verified: row.verification === 'verificado',
  };
}

export function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    image: row.image_url,
    optionName: row.option_name,
    active: row.is_active,
    variants: [...(row.product_variants ?? [])]
      .sort((a, b) => a.sort - b.sort)
      .map((v) => ({ id: v.id, label: v.label, price: v.price, oldPrice: v.old_price })),
  };
}

function timeAgo(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'Ahora';
  if (min < 60) return `Hace ${min} min`;
  return `Hace ${Math.round(min / 60)} h`;
}

export function toStory(row) {
  const leftH = Math.max(0, Math.round((new Date(row.expires_at).getTime() - Date.now()) / 3600000));
  return {
    id: row.id,
    caption: row.caption || 'Historia',
    image: row.image_url,
    time: timeAgo(row.created_at),
    views: row.story_views?.[0]?.count ?? 0,
    expiresIn: `${leftH} h`,
  };
}

export function toJob(row) {
  return { id: row.id, title: row.title, type: row.job_type, pay: row.pay, description: row.description, status: row.status, interested: 0 };
}

/** Carga el negocio del dueño, o uno por id (el admin en "Ver como", aunque el negocio no tenga dueño). */
export async function loadProviderData(ownerId, businessId = null) {
  const base = supabase.from('businesses').select('*');
  const { data: b, error } = await (businessId ? base.eq('id', businessId) : base.eq('owner_id', ownerId)).maybeSingle();
  if (error || !b) return { error: businessId ? 'No encontramos este negocio.' : 'No encontramos tu negocio.' };
  const [products, stories, jobs, payouts] = await Promise.all([
    supabase.from('products').select('*, product_variants(*)').eq('business_id', b.id).order('sort').order('created_at'),
    supabase
      .from('stories')
      .select('*, story_views(count)')
      .eq('business_id', b.id)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false }),
    supabase.from('job_posts').select('*').eq('business_id', b.id).order('created_at', { ascending: false }),
    supabase.from('payouts').select('*').eq('business_id', b.id).order('period_start', { ascending: false }),
  ]);
  return {
    business: toBusiness(b),
    catalog: (products.data ?? []).map(toProduct),
    stories: (stories.data ?? []).map(toStory),
    jobs: (jobs.data ?? []).map(toJob),
    payouts: payouts.data ?? [],
  };
}

export async function updateBusiness(id, draft) {
  const { error } = await supabase
    .from('businesses')
    .update({
      name: draft.name,
      description: draft.description,
      hours: draft.hours,
      address: draft.address,
      zone: draft.zone,
      phone: draft.phone,
      cover_url: draft.cover,
    })
    .eq('id', id);
  return error ? { error: 'No pudimos guardar los cambios.' } : {};
}

export async function setBusinessOpen(id, open) {
  const { error } = await supabase.from('businesses').update({ is_open: open }).eq('id', id);
  return error ? { error: 'No pudimos cambiar el estado.' } : {};
}

const limitMessage = (error) =>
  /límite/i.test(error?.message ?? '') ? error.message : 'No pudimos guardar el producto. Intenta de nuevo.';

/** Crea o actualiza un producto con sus variantes. `original` es la versión guardada (null si es nuevo). */
export async function saveProduct(businessId, draft, original) {
  const fields = {
    name: draft.name.trim(),
    description: draft.description.trim(),
    image_url: draft.image,
    option_name: draft.optionName.trim(),
    is_active: draft.active,
  };
  let productId = original?.id;
  if (!productId) {
    const { data, error } = await supabase.from('products').insert({ ...fields, business_id: businessId }).select('id').single();
    if (error) return { error: limitMessage(error) };
    productId = data.id;
  } else {
    const { error } = await supabase.from('products').update(fields).eq('id', productId);
    if (error) return { error: limitMessage(error) };
  }

  const keptIds = draft.variants.filter((v) => isUuid(v.id)).map((v) => v.id);
  const removed = (original?.variants ?? []).filter((v) => !keptIds.includes(v.id)).map((v) => v.id);
  if (removed.length) {
    const { error } = await supabase.from('product_variants').delete().in('id', removed);
    if (error) return { error: 'No pudimos quitar una opción.' };
  }
  for (const [i, v] of draft.variants.entries()) {
    const row = { label: v.label.trim(), price: Number(v.price), old_price: v.oldPrice ? Number(v.oldPrice) : null, sort: i };
    const { error } = isUuid(v.id)
      ? await supabase.from('product_variants').update(row).eq('id', v.id)
      : await supabase.from('product_variants').insert({ ...row, product_id: productId });
    if (error) return { error: 'No pudimos guardar una opción. Revisa los precios.' };
  }
  return { id: productId };
}

export async function setProductActive(id, active) {
  const { error } = await supabase.from('products').update({ is_active: active }).eq('id', id);
  return error ? { error: limitMessage(error) } : {};
}

export async function createStory(businessId, imageUrl, caption) {
  const { error } = await supabase.from('stories').insert({ business_id: businessId, image_url: imageUrl, caption });
  return error ? { error: 'No pudimos publicar la historia.' } : {};
}

export async function deleteStory(id) {
  const { error } = await supabase.from('stories').delete().eq('id', id);
  return error ? { error: 'No pudimos borrar la historia.' } : {};
}

export async function createJob(businessId, form) {
  const { error } = await supabase
    .from('job_posts')
    .insert({ business_id: businessId, title: form.title, job_type: form.type, pay: form.pay, description: form.description });
  return error ? { error: 'No pudimos publicar la vacante.' } : {};
}

export async function closeJob(id) {
  const { error } = await supabase.from('job_posts').update({ status: 'cerrada' }).eq('id', id);
  return error ? { error: 'No pudimos cerrar la vacante.' } : {};
}
