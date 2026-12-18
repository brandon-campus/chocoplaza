import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Clock, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { useStartChat } from '../state/useStartChat';
import { Img, OpenStatus, PageLoader, ProductCard, VerifiedBadge } from '../components/ui';
import { StoryViewer } from '../components/Stories';
import { groupStories, unseenCount, useSeenStories } from '../state/stories';
import { SITE_URL, useSeo } from '../lib/seo';

// Tipo de schema.org según la categoría y el rubro del negocio
function schemaType(b) {
  if (b.category === 'hoteleria') return 'Hotel';
  if (b.category === 'servicios') return 'ProfessionalService';
  if (b.category === 'alimentacion') return /restaurante|comida|almuerzo/i.test(b.sub ?? '') ? 'Restaurant' : 'GroceryStore';
  return 'Store';
}

function businessSeo(b) {
  if (!b) return { noindex: true };
  return {
    title: `${b.name}: ${b.sub} en ${b.zone ? `${b.zone}, ` : ''}Quibdó`,
    description: `${b.name}, ${(b.sub ?? '').toLowerCase()} en ${b.zone ? `${b.zone}, ` : ''}Quibdó. ${b.description ?? ''}`,
    image: b.cover,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': schemaType(b),
      name: b.name,
      description: b.description || undefined,
      image: b.cover || undefined,
      url: `${SITE_URL}/negocio/${b.id}`,
      telephone: b.phone || undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: b.address || undefined,
        addressLocality: 'Quibdó',
        addressRegion: 'Chocó',
        addressCountry: 'CO',
      },
    },
  };
}

export default function Business() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [startChat, opening] = useStartChat();
  const { getBusiness, getCategory, isRequestOnly, productsOf, stories, loading } = useCatalog();
  const { seen } = useSeenStories();
  const [storyOpen, setStoryOpen] = useState(false);
  const business = getBusiness(id);
  useSeo(businessSeo(business));
  if (loading && !business) return <PageLoader />;
  if (!business) return <Navigate to="/" replace />;

  const category = getCategory(business.category);
  const items = productsOf(business.id);
  const requestOnly = isRequestOnly(business);
  const storyGroups = groupStories(stories.filter((s) => s.businessId === business.id));
  const hasStories = storyGroups.length > 0;
  const allSeen = hasStories && unseenCount(storyGroups[0], seen) === 0;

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
            className={`business-avatar ${hasStories ? 'has-story' : ''} ${allSeen ? 'is-seen' : ''}`}
            onClick={() => setStoryOpen(true)}
            aria-label={hasStories ? `Ver historias del negocio${allSeen ? ', ya vistas' : ''}` : business.name}
            disabled={!hasStories}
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

      {storyOpen && <StoryViewer groups={storyGroups} onClose={() => setStoryOpen(false)} />}
    </div>
  );
}
