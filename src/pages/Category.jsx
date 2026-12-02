import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { BusinessCard, PageHeader, PageLoader } from '../components/ui';
import { useSeo } from '../lib/seo';

export default function Category() {
  const { slug } = useParams();
  const { businesses, getCategory, sortByPlan, loading } = useCatalog();
  const category = getCategory(slug);
  const [sub, setSub] = useState('Todos');
  const [onlyOpen, setOnlyOpen] = useState(false);
  useSeo(
    category
      ? {
          title: `${category.name} en Quibdó`,
          description: `${category.description}. Encuentra ${category.name.toLowerCase()} en Quibdó, ${
            category.checkout ? 'pide a domicilio y paga en línea' : 'consulta precios y coordina por chat'
          } en Choco Plaza.`,
        }
      : { noindex: true },
  );
  if (loading && !category) return <PageLoader />;
  if (!category) return <Navigate to="/" replace />;

  const inCategory = businesses.filter((b) => b.category === slug);
  const subs = ['Todos', ...new Set(inCategory.map((b) => b.sub))];
  const list = sortByPlan(inCategory.filter((b) => (sub === 'Todos' || b.sub === sub) && (!onlyOpen || b.open)));

  return (
    <div className="page">
      <PageHeader title={category.name} subtitle={category.description} />

      {!category.checkout && (
        <div className="notice">
          <MessageCircle size={18} />
          <p className="t-body-sm">
            En {category.name.toLowerCase()} la reserva o el trabajo se acuerda por chat directamente con el negocio.
          </p>
        </div>
      )}

      <div className="chips" role="tablist" aria-label="Filtrar por tipo de negocio">
        {subs.map((s) => (
          <button key={s} className={`chip ${s === sub ? 'active' : ''}`} onClick={() => setSub(s)} role="tab" aria-selected={s === sub}>
            {s}
          </button>
        ))}
        <button className={`chip ${onlyOpen ? 'active' : ''}`} onClick={() => setOnlyOpen(!onlyOpen)} aria-pressed={onlyOpen}>
          Abiertos ahora
        </button>
      </div>

      <p className="t-body-sm muted result-count">
        {list.length} {list.length === 1 ? 'negocio' : 'negocios'}
      </p>
      <div className="business-grid">
        {list.map((b) => (
          <BusinessCard key={b.id} business={b} />
        ))}
      </div>
    </div>
  );
}
