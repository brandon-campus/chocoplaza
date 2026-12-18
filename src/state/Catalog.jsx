import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, DEMO_MODE } from '../lib/supabase';
import {
  PLAN_RANK,
  categories as categoryMeta,
  getBusiness as getMockBusiness,
  getProduct as getMockProduct,
  stories as mockStories,
} from '../data/mock';

/**
 * Catálogo público (fase 4): categorías, negocios verificados, productos y historias desde Supabase.
 * Los negocios se identifican por su slug (URL /negocio/:slug); los productos por su uuid.
 * Si un id no está en el catálogo (pedidos de la demo creados con los datos del prototipo),
 * se busca en los datos de ejemplo para no romper esas pantallas.
 */
const CatalogContext = createContext(null);

const metaBySlug = Object.fromEntries(categoryMeta.map((c) => [c.slug, c]));

function toCategory(row) {
  const meta = metaBySlug[row.slug] ?? {};
  return { slug: row.slug, name: row.name, description: row.description, checkout: row.checkout, icon: meta.icon ?? 'store', tone: meta.tone ?? 'emerald' };
}

function toBusiness(row) {
  return {
    id: row.slug,
    dbId: row.id,
    name: row.name,
    category: row.category,
    sub: row.subcategory,
    plan: row.plan,
    verified: row.verification === 'verificado',
    open: row.is_open,
    hours: row.hours,
    zone: row.zone,
    address: row.address,
    phone: row.phone,
    delivery: row.delivery_time,
    cover: row.cover_url,
    description: row.description,
  };
}

function toProduct(row, businessSlug, checkout) {
  const variants = (row.product_variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.sort - b.sort)
    .map((v) => ({ id: v.id, label: v.label, price: v.price, oldPrice: v.old_price ?? undefined }));
  const base = { id: row.id, businessId: businessSlug, name: row.name, description: row.description, image: row.image_url };
  if (checkout) return variants.length ? { ...base, optionName: row.option_name, variants } : null;
  return { ...base, unit: row.unit ?? 'trabajo', price: row.base_price ?? variants[0]?.price ?? 0, from: row.price_from };
}

function toStory(row, businessSlug) {
  const min = Math.round((Date.now() - new Date(row.created_at).getTime()) / 60000);
  return {
    id: row.id,
    businessId: businessSlug,
    image: row.image_url,
    caption: row.caption,
    featured: row.is_featured,
    createdAt: row.created_at,
    time: min < 60 ? `Hace ${Math.max(1, min)} min` : `Hace ${Math.round(min / 60)} h`,
  };
}

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, categories: [], businesses: [], products: [], stories: [] });

  const load = useCallback(async () => {
    const [cats, biz, prods, sts] = await Promise.all([
      supabase.from('categories').select('*').order('sort'),
      supabase.from('businesses').select('*').eq('verification', 'verificado'),
      supabase.from('products').select('*, product_variants(*)').eq('is_active', true).order('sort').order('created_at'),
      supabase
        .from('stories')
        .select('*')
        .eq('is_hidden', false)
        .gt('expires_at', new Date().toISOString())
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false }),
    ]);
    if (cats.error || biz.error || prods.error) {
      setState((s) => ({ ...s, loading: false, error: 'No pudimos cargar los negocios. Revisa tu conexión.' }));
      return;
    }
    const categories = cats.data.map(toCategory);
    const checkoutBySlug = Object.fromEntries(categories.map((c) => [c.slug, c.checkout]));
    const businesses = biz.data.map(toBusiness);
    const bizByDbId = Object.fromEntries(businesses.map((b) => [b.dbId, b]));
    const products = prods.data
      .filter((p) => bizByDbId[p.business_id])
      .map((p) => {
        const b = bizByDbId[p.business_id];
        return toProduct(p, b.id, checkoutBySlug[b.category]);
      })
      .filter(Boolean);
    let stories = (sts.data ?? []).filter((s) => bizByDbId[s.business_id]).map((s) => toStory(s, bizByDbId[s.business_id].id));
    // Demo sin historias reales todavía: se muestran las de ejemplo para que el inicio no quede vacío
    if (!stories.length && DEMO_MODE) stories = mockStories.filter((s) => businesses.some((b) => b.id === s.businessId));
    setState({ loading: false, error: null, categories, businesses, products, stories });
  }, []);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    load();
  }, [load]);

  const value = useMemo(() => {
    const bizById = new Map(state.businesses.map((b) => [b.id, b]));
    const prodById = new Map(state.products.map((p) => [p.id, p]));
    const catBySlug = new Map(state.categories.map((c) => [c.slug, c]));
    // Fuera del modo demo no se recurre nunca a los datos de ejemplo
    const getBusiness = (id) => bizById.get(id) ?? (DEMO_MODE ? getMockBusiness(id) : undefined);
    const getCategory = (slug) => catBySlug.get(slug) ?? metaBySlug[slug];
    return {
      ...state,
      reload: load,
      getBusiness,
      getProduct: (id) => prodById.get(id) ?? (DEMO_MODE ? getMockProduct(id) : undefined),
      getCategory,
      productsOf: (businessId) => state.products.filter((p) => p.businessId === businessId),
      isRequestOnly: (business) => !getCategory(business.category)?.checkout,
      sortByPlan: (list) => [...list].sort((a, b) => PLAN_RANK[a.plan] - PLAN_RANK[b.plan] || Number(b.open) - Number(a.open)),
      minPrice: (product) => (product.variants ? Math.min(...product.variants.map((v) => v.price)) : product.price),
    };
  }, [state, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog debe usarse dentro de CatalogProvider');
  return ctx;
}
