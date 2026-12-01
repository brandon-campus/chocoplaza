import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Clock, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { useStartChat } from '../state/useStartChat';
import { Img, OpenStatus, PageLoader, ProductCard, VerifiedBadge } from '../components/ui';
import { StoryViewer } from '../components/Stories';

export default function Business() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [startChat, opening] = useStartChat();
  const { getBusiness, getCategory, isRequestOnly, productsOf, stories, loading } = useCatalog();
  const [storyOpen, setStoryOpen] = useState(false);
  const business = getBusiness(id);
  if (loading && !business) return <PageLoader />;
  if (!business) return <Navigate to="/" replace />;

  const category = getCategory(business.category);
  const items = productsOf(business.id);
  const requestOnly = isRequestOnly(business);
  const businessStories = stories.filter((s) => s.businessId === business.id);

  const chat = () => startChat(business.id);

  return (
    <div className="page business-page">
      <div className="business-cover">
        <Img src={business.cover} alt={business.name} />
        <button className="icon-btn on-image" onClick={() => navigate(-1)} aria-label="Volver">
          <ChevronLeft size={22} />
        </button>
      </div>

      <section className="business-head card">
        <div className="business-head-top">
          <button
            className={`business-avatar ${businessStories.length ? 'has-story' : ''}`}
            onClick={() => businessStories.length && setStoryOpen(true)}
            aria-label={businessStories.length ? 'Ver historia del negocio' : business.name}
            disabled={!businessStories.length}
          >
            <Img src={business.cover} alt="" />
          </button>
          <div>
            <p className="t-label-sm muted">
              {category.name} · {business.sub}
            </p>
            <h1 className="t-headline-md">{business.name}</h1>
            <div className="business-badges">
              {business.verified && <VerifiedBadge />}
              <OpenStatus open={business.open} />
            </div>
          </div>
        </div>
        <p className="t-body-md">{business.description}</p>
        <ul className="business-facts t-body-sm">
          <li>
            <Clock size={16} /> {business.hours}
          </li>
          <li>
            <MapPin size={16} /> {business.address}
          </li>
          {!requestOnly && (
            <li>
              <Truck size={16} /> Domicilio en {business.delivery}
            </li>
          )}
          <li>
            <Phone size={16} /> {business.phone}
          </li>
        </ul>
        <div className="business-actions">
          <button className={`btn ${requestOnly ? 'btn-primary' : 'btn-secondary'}`} onClick={chat} disabled={opening}>
            <MessageCircle size={18} /> {requestOnly ? 'Escribir para reservar o cotizar' : 'Escribir al negocio'}
          </button>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="t-headline-sm">{requestOnly ? 'Servicios' : 'Catálogo'}</h2>
          <span className="t-body-sm muted">
            {items.length} {items.length === 1 ? 'opción' : 'opciones'}
          </span>
        </div>
        {!business.open && !requestOnly && (
          <div className="notice warn">
            <Clock size={18} />
            <p className="t-body-sm">El negocio está cerrado. Puedes ver el catálogo, pero no recibe pedidos hasta que abra.</p>
          </div>
        )}
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {storyOpen && <StoryViewer stories={businessStories} onClose={() => setStoryOpen(false)} />}
    </div>
  );
}
