import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, ChevronRight, Lock, Search, Store } from 'lucide-react';
import heroImg from '../assets/story_rio.jpg';
import { useCatalog } from '../state/Catalog';
import { greeting } from '../lib/format';
import { useApp } from '../state/AppState';
import { BusinessCard, PageLoader, ProductCard, SectionHeader } from '../components/ui';
import { CATEGORY_ICONS } from '../components/categoryIcons';
import { StoriesRow } from '../components/Stories';
import { useSeo } from '../lib/seo';

export default function Home() {
  useSeo();
  const { user, pro } = useApp();
  const { businesses, categories, products, sortByPlan, stories, loading, error } = useCatalog();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const promos = products.filter((p) => p.variants?.some((v) => v.oldPrice));
  const openNow = sortByPlan(businesses.filter((b) => b.open)).slice(0, 6);

  return (
    <div className="page home">
      <section className="hero">
        <img src={heroImg} alt="" className="hero-img" />
        <div className="hero-overlay">
          <p className="t-label-md hero-kicker">Quibdó, Chocó</p>
          <h1 className="t-headline-xl">
            ¡{greeting()}
            {user.firstName ? `, ${user.firstName}` : ''}!
          </h1>
          <p className="t-body-lg">¿Qué necesitas hoy? Pide a los negocios de tu ciudad sin salir de casa.</p>
          <form
            className="hero-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/buscar?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <Search size={20} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Carne, almuerzo, electricista…" aria-label="Buscar" />
            <button type="submit" className="btn btn-primary btn-sm">
              Buscar
            </button>
          </form>
        </div>
      </section>

      {error && (
        <div className="notice warn">
          <p className="t-body-sm">{error}</p>
        </div>
      )}
      {loading && <PageLoader />}

      {stories.length > 0 && (
        <section>
          <SectionHeader title="Historias de los negocios" />
          <StoriesRow stories={stories} />
        </section>
      )}

      <section>
        <SectionHeader title="Categorías" />
        <div className="category-grid">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon];
            return (
              <Link key={c.slug} to={`/categoria/${c.slug}`} className={`category-card tone-${c.tone}`}>
                <span className="category-icon">
                  <Icon size={26} />
                </span>
                <span className="category-text">
                  <strong className="t-label-lg">{c.name}</strong>
                  <span className="t-body-sm muted">{c.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {promos.length > 0 && (
        <section>
          <SectionHeader title="Promociones del día" to="/buscar?promo=1" />
          <div className="h-scroll">
            {promos.map((p) => (
              <ProductCard key={p.id} product={p} showBusiness />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHeader title="Abiertos ahora" to="/buscar" />
        <div className="business-grid">
          {openNow.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
      </section>

      <section className="promo-banners">
        <Link to="/empleos" className="banner banner-jobs">
          <span className="banner-icon">
            <Briefcase size={24} />
          </span>
          <span className="banner-text">
            <strong className="t-label-lg">Ofertas de empleo en Quibdó</strong>
            <span className="t-body-sm">Los negocios de Choco Plaza publican sus vacantes aquí.</span>
          </span>
          {pro ? <ChevronRight size={20} /> : <span className="pro-pill"><Lock size={12} /> PRO</span>}
        </Link>
        <div className="banner banner-sell">
          <span className="banner-icon">
            <Store size={24} />
          </span>
          <span className="banner-text">
            <strong className="t-label-lg">¿Tienes un negocio?</strong>
            <span className="t-body-sm">Vende en Choco Plaza y recibe pedidos pagados. Se registra con una cuenta de negocio aparte.</span>
          </span>
          <ChevronRight size={20} />
        </div>
      </section>
    </div>
  );
}
