import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, ChevronLeft, Clock, MapPin, Minus, Plus, Store } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { money } from '../lib/format';

/** Imagen con carga diferida y un reemplazo con la marca si no carga (conexiones lentas). */
export function Img({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <Store size={28} />
      </div>
    );
  }
  return (
    <img
      // Aparece con un fundido al terminar de cargar; si ya estaba en caché, se muestra de una
      ref={(el) => {
        if (el?.complete && el.naturalWidth) el.classList.replace('img-loading', 'img-ready');
      }}
      className={`${className} img-loading`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={(e) => e.currentTarget.classList.replace('img-loading', 'img-ready')}
      onError={() => setFailed(true)}
    />
  );
}

/** Foto de perfil, o las iniciales si la cuenta no tiene foto. */
export function Avatar({ src, name, size = 40, className = '' }) {
  if (src) return <img src={src} alt="" className={`avatar ${className}`} style={{ width: size, height: size }} />;
  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <span className={`avatar avatar-initials ${className}`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials}
    </span>
  );
}

/** Indicador de carga para páginas que dependen del catálogo. */
export function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Cargando">
      <span className="spinner" />
    </div>
  );
}

export function PageHeader({ title, subtitle, back = true, action }) {
  const navigate = useNavigate();
  return (
    <div className="page-header">
      {back && (
        <button className="icon-btn" onClick={() => navigate(-1)} aria-label="Volver">
          <ChevronLeft size={22} />
        </button>
      )}
      <div className="page-header-text">
        <h1 className="t-headline-md">{title}</h1>
        {subtitle && <p className="t-body-sm muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function VerifiedBadge({ compact = false }) {
  return (
    <span className="verified" title="Negocio verificado por Choco Plaza">
      <BadgeCheck size={compact ? 14 : 16} />
      {!compact && <span>Verificado</span>}
    </span>
  );
}

export function OpenStatus({ open }) {
  return <span className={`open-status ${open ? 'is-open' : 'is-closed'}`}>{open ? 'Abierto' : 'Cerrado'}</span>;
}

export function QtyStepper({ value, onChange, min = 0 }) {
  return (
    <div className="qty">
      <button onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Quitar uno">
        <Minus size={16} />
      </button>
      <span className="tnum">{value}</span>
      <button onClick={() => onChange(value + 1)} aria-label="Agregar uno">
        <Plus size={16} />
      </button>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={28} />
      </div>
      <h2 className="t-headline-sm">{title}</h2>
      {text && <p className="t-body-md muted">{text}</p>}
      {action}
    </div>
  );
}

export function SectionHeader({ title, to, linkLabel = 'Ver todo' }) {
  return (
    <div className="section-header">
      <h2 className="t-headline-sm">{title}</h2>
      {to && (
        <Link to={to} className="link t-label-lg">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function BusinessCard({ business, layout = 'row' }) {
  const { getCategory } = useCatalog();
  const category = getCategory(business.category);
  return (
    <Link to={`/negocio/${business.id}`} className={`business-card ${layout}`}>
      <div className="business-card-media">
        <Img src={business.cover} alt={business.name} />
        {business.plan === 'premium' && <span className="chip-featured">Destacado</span>}
      </div>
      <div className="business-card-body">
        <div className="business-card-title">
          <h3 className="t-label-lg">{business.name}</h3>
          {business.verified && <VerifiedBadge compact />}
        </div>
        <p className="t-body-sm muted">
          {business.sub} · {business.zone}
        </p>
        <div className="business-card-meta t-body-sm">
          <OpenStatus open={business.open} />
          {category.checkout && business.delivery ? (
            <span className="meta-item">
              <Clock size={13} /> {business.delivery}
            </span>
          ) : (
            <span className="meta-item">
              <MapPin size={13} /> Coordina por chat
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCard({ product, showBusiness = false }) {
  const { getBusiness, isRequestOnly, minPrice } = useCatalog();
  const business = getBusiness(product.businessId);
  const requestOnly = isRequestOnly(business);
  const discounted = product.variants?.find((v) => v.oldPrice);
  return (
    <Link to={`/producto/${product.id}`} className="product-card">
      <div className="product-card-media">
        <Img src={product.image} alt={product.name} />
        {discounted && (
          <span className="chip-discount">-{Math.round((1 - discounted.price / discounted.oldPrice) * 100)}%</span>
        )}
      </div>
      <div className="product-card-body">
        <h3 className="t-label-lg clamp-2">{product.name}</h3>
        {showBusiness && <p className="t-body-sm muted clamp-1">{business.name}</p>}
        <div className="price-row">
          <span className="price tnum">
            {product.from || (product.variants?.length > 1 && new Set(product.variants.map((v) => v.price)).size > 1)
              ? 'Desde '
              : ''}
            {money(discounted ? discounted.price : minPrice(product))}
          </span>
          {discounted && <span className="price-old tnum">{money(discounted.oldPrice)}</span>}
          {requestOnly && <span className="t-body-sm muted">/ {product.unit}</span>}
        </div>
      </div>
    </Link>
  );
}
