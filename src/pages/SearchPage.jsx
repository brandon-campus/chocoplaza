import { useSearchParams } from 'react-router-dom';
import { Bot, Search } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { normalize } from '../lib/format';
import { useApp } from '../state/AppState';
import { useSeo } from '../lib/seo';
import { BusinessCard, EmptyState, PageHeader, ProductCard, SectionHeader } from '../components/ui';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const { setAssistantOpen } = useApp();
  const { businesses, categories, getBusiness, products, sortByPlan } = useCatalog();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const promo = params.get('promo') === '1';
  useSeo({
    title: q ? `Resultados para "${q}"` : promo ? 'Promociones del día en Quibdó' : 'Buscar negocios y productos en Quibdó',
    description: 'Busca negocios, productos y servicios de Quibdó: comida, mercado, ferretería, ropa, hoteles y profesionales.',
    noindex: Boolean(q),
  });

  const update = (next) => {
    const merged = { q, cat, ...next };
    const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v));
    setParams(clean, { replace: true });
  };

  const term = normalize(q.trim());
  const inCat = (b) => !cat || b.category === cat;
  const hit = (text) => !term || normalize(text).includes(term);

  const foundBusinesses = promo
    ? []
    : sortByPlan(businesses.filter((b) => inCat(b) && (hit(`${b.name} ${b.sub} ${b.description}`))));
  const foundProducts = products.filter((p) => {
    const b = getBusiness(p.businessId);
    if (promo) return p.variants?.some((v) => v.oldPrice);
    return inCat(b) && term && hit(`${p.name} ${p.description}`);
  });
  const nothing = !foundBusinesses.length && !foundProducts.length;

  return (
    <div className="page">
      <PageHeader title={promo ? 'Promociones del día' : 'Buscar'} back={promo} />

      {!promo && (
        <>
          <form className="search-field" role="search" onSubmit={(e) => e.preventDefault()}>
            <Search size={20} />
            <input
              value={q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Busca negocios o productos"
              aria-label="Buscar"
              autoFocus
            />
          </form>
          <div className="chips">
            <button className={`chip ${!cat ? 'active' : ''}`} onClick={() => update({ cat: '' })}>
              Todo
            </button>
            {categories.map((c) => (
              <button key={c.slug} className={`chip ${cat === c.slug ? 'active' : ''}`} onClick={() => update({ cat: c.slug })}>
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}

      {nothing ? (
        <EmptyState
          icon={Search}
          title="No encontramos resultados"
          text="Prueba con otra palabra, o pregúntale a Choco con tus propias palabras."
          action={
            <button className="btn btn-primary" onClick={() => setAssistantOpen(true)}>
              <Bot size={18} /> Preguntarle a Choco
            </button>
          }
        />
      ) : (
        <>
          {foundProducts.length > 0 && (
            <section>
              {!promo && <SectionHeader title="Productos y servicios" />}
              <div className="product-grid">
                {foundProducts.map((p) => (
                  <ProductCard key={p.id} product={p} showBusiness />
                ))}
              </div>
            </section>
          )}
          {foundBusinesses.length > 0 && (
            <section>
              <SectionHeader title={term ? 'Negocios' : 'Todos los negocios'} />
              <div className="business-grid">
                {foundBusinesses.map((b) => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
