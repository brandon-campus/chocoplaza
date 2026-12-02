import { Link, useNavigate } from 'react-router-dom';
import { Info, ShoppingCart } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { money } from '../lib/format';
import { useApp } from '../state/AppState';
import { EmptyState, Img, PageHeader, QtyStepper } from '../components/ui';
import { usePrivatePage } from '../lib/seo';

export default function Cart() {
  usePrivatePage('Carrito');
  const { cartGroups, cartTotal, setQty } = useApp();
  const { getBusiness } = useCatalog();
  const navigate = useNavigate();

  if (!cartGroups.length) {
    return (
      <div className="page">
        <PageHeader title="Carrito" />
        <EmptyState
          icon={ShoppingCart}
          title="Tu carrito está vacío"
          text="Explora los negocios de Quibdó y agrega lo que necesites."
          action={
            <Link to="/" className="btn btn-primary">
              Ir al inicio
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Carrito" />
      {cartGroups.length > 1 && (
        <div className="notice">
          <Info size={18} />
          <p className="t-body-sm">
            Tienes productos de {cartGroups.length} negocios. Se crea un pedido por negocio, cada uno con su domicilio.
          </p>
        </div>
      )}

      <div className="checkout-layout">
        <div className="stack">
          {cartGroups.map((g) => {
            const business = getBusiness(g.businessId);
            return (
              <section key={g.businessId} className="card cart-group">
                <Link to={`/negocio/${business.id}`} className="cart-group-head t-label-lg">
                  {business.name}
                </Link>
                {g.lines.map((l) => (
                  <div key={`${l.productId}-${l.variantId}`} className="cart-line">
                    <Img src={l.product.image} alt="" />
                    <div className="cart-line-info">
                      <strong className="t-label-lg clamp-2">{l.product.name}</strong>
                      <span className="t-body-sm muted">
                        {l.product.optionName}: {l.variant.label}
                      </span>
                      <span className="t-label-lg tnum">{money(l.total)}</span>
                    </div>
                    <QtyStepper value={l.qty} onChange={(n) => setQty(l.productId, l.variantId, n)} />
                  </div>
                ))}
                <dl className="totals t-body-sm">
                  <div>
                    <dt>Subtotal</dt>
                    <dd className="tnum">{money(g.subtotal)}</dd>
                  </div>
                  <div>
                    <dt>Domicilio</dt>
                    <dd className="tnum">{money(g.deliveryFee)}</dd>
                  </div>
                </dl>
              </section>
            );
          })}
        </div>

        <aside className="card summary">
          <h2 className="t-headline-sm">Resumen</h2>
          <dl className="totals">
            <div className="grand">
              <dt>Total a pagar</dt>
              <dd className="tnum">{money(cartTotal)}</dd>
            </div>
          </dl>
          <button className="btn btn-primary btn-block desktop-only" onClick={() => navigate('/checkout')}>
            Continuar al pago
          </button>
        </aside>
      </div>

      <div className="action-bar mobile-only">
        <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>
          Continuar al pago · <span className="tnum">{money(cartTotal)}</span>
        </button>
      </div>
    </div>
  );
}
