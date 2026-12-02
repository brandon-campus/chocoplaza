import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { money } from '../lib/format';
import { useApp } from '../state/AppState';
import { useStartChat } from '../state/useStartChat';
import { Img, OpenStatus, PageLoader, QtyStepper, VerifiedBadge } from '../components/ui';
import { SITE_URL, useSeo } from '../lib/seo';

function productSeo(p, b) {
  if (!p || !b) return { noindex: true };
  const prices = p.variants ? p.variants.map((v) => v.price) : [p.price];
  const low = Math.min(...prices);
  return {
    title: `${p.name} en ${b.name}, Quibdó`,
    description: `${p.name} ${p.from ? 'desde ' : ''}${money(low)} en ${b.name} (${b.zone ? `${b.zone}, ` : ''}Quibdó). ${p.description ?? ''}`,
    image: p.image,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: p.description || undefined,
      image: p.image || undefined,
      url: `${SITE_URL}/producto/${p.id}`,
      brand: { '@type': 'Brand', name: b.name },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'COP',
        lowPrice: low,
        highPrice: Math.max(...prices),
        offerCount: prices.length,
        availability: b.open ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        seller: { '@type': 'Organization', name: b.name, url: `${SITE_URL}/negocio/${b.id}` },
      },
    },
  };
}

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, showToast } = useApp();
  const [startChat, opening] = useStartChat();
  const { getBusiness, getProduct, isRequestOnly, loading } = useCatalog();
  const product = getProduct(id);
  const [chosenVariant, setVariantId] = useState(null);
  const [qty, setQty] = useState(1);
  useSeo(productSeo(product, product ? getBusiness(product.businessId) : undefined));
  if (loading && !product) return <PageLoader />;
  if (!product) return <Navigate to="/" replace />;

  // El producto puede llegar después del primer render: por defecto se elige la primera opción.
  const variantId = chosenVariant ?? product.variants?.[0]?.id;
  const business = getBusiness(product.businessId);
  const requestOnly = isRequestOnly(business);
  const variant = product.variants?.find((v) => v.id === variantId);

  const add = () => {
    addToCart(product.id, variant.id, qty);
    showToast({ text: `${qty} × ${product.name} agregado`, to: '/carrito', linkLabel: 'Ver carrito' });
    navigate(-1);
  };

  const request = () => startChat(business.id, `Hola, me interesa: ${product.name}. ¿Qué disponibilidad tienen?`);

  return (
    <div className="page product-page">
      <div className="product-hero">
        <Img src={product.image} alt={product.name} />
        <button className="icon-btn on-image" onClick={() => navigate(-1)} aria-label="Volver">
          <ChevronLeft size={22} />
        </button>
      </div>

      <div className="product-layout">
        <section className="card product-info">
          <h1 className="t-headline-md">{product.name}</h1>
          <p className="t-body-md muted">{product.description}</p>

          {requestOnly ? (
            <p className="price-lg tnum">
              {product.from ? 'Desde ' : ''}
              {money(product.price)} <span className="t-body-md muted">/ {product.unit}</span>
            </p>
          ) : (
            <>
              <p className="price-lg tnum">
                {money(variant.price)}
                {variant.oldPrice && <span className="price-old">{money(variant.oldPrice)}</span>}
              </p>
              <fieldset className="options">
                <legend className="t-label-lg">{product.optionName}</legend>
                <div className="option-list">
                  {product.variants.map((v) => (
                    <label key={v.id} className={`option ${v.id === variantId ? 'selected' : ''}`}>
                      <input type="radio" name="variant" value={v.id} checked={v.id === variantId} onChange={() => setVariantId(v.id)} />
                      <span className="t-label-lg">{v.label}</span>
                      <span className="t-body-sm tnum">{money(v.price)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="qty-row">
                <span className="t-label-lg">Cantidad</span>
                <QtyStepper value={qty} onChange={setQty} min={1} />
              </div>
            </>
          )}
        </section>

        <Link to={`/negocio/${business.id}`} className="card seller-card">
          <Img src={business.cover} alt="" />
          <div>
            <strong className="t-label-lg">
              {business.name} {business.verified && <VerifiedBadge compact />}
            </strong>
            <span className="t-body-sm muted">
              {business.sub} · {business.zone}
            </span>
            <OpenStatus open={business.open} />
          </div>
          <ChevronRight size={20} className="muted" />
        </Link>

        {requestOnly && (
          <p className="t-body-sm muted info-text">
            {business.sub === 'Hotel' || business.sub === 'Hostal'
              ? 'Las reservas se acuerdan por chat con el hotel. El pago se hace directamente con el negocio.'
              : 'El trabajo se acuerda por chat con el profesional. El pago se hace directamente con él.'}
          </p>
        )}
      </div>

      <div className="action-bar">
        {requestOnly ? (
          <button className="btn btn-primary btn-block" onClick={request} disabled={opening}>
            <MessageCircle size={18} /> Solicitar por chat
          </button>
        ) : (
          <button className="btn btn-primary btn-block" onClick={add} disabled={!business.open}>
            {business.open ? (
              <>
                Agregar al carrito · <span className="tnum">{money(variant.price * qty)}</span>
              </>
            ) : (
              'Negocio cerrado'
            )}
          </button>
        )}
      </div>
    </div>
  );
}
