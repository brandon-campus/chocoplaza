import { Link, Navigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, CircleX, MapPin, MessageCircle, Package, ShieldCheck } from 'lucide-react';
import { ORDER_STEPS, STATUS_LABELS } from '../data/mock';
import { useOrderCourier } from '../state/useOrderCourier';
import { useCatalog } from '../state/Catalog';
import { DEMO_MODE } from '../lib/supabase';
import { money } from '../lib/format';
import { useApp } from '../state/AppState';
import { useStartChat } from '../state/useStartChat';

// Un negocio suspendido sale del catálogo, pero sus pedidos se siguen viendo
const UNAVAILABLE_BUSINESS = { name: 'Negocio no disponible', cover: null };
import { EmptyState, Img, PageHeader } from '../components/ui';
import { usePrivatePage } from '../lib/seo';

const stepLabel = (status) => STATUS_LABELS[status];
const orderTotal = (o) => o.items.reduce((s, i) => s + i.price * i.qty, 0) + o.deliveryFee;
const isClosed = (o) => o.status === 'entregado' || o.status === 'cancelado';

export function OrderList() {
  usePrivatePage('Mis pedidos');
  const { myOrders: orders } = useApp();
  const { getBusiness } = useCatalog();
  const active = orders.filter((o) => !isClosed(o));
  const past = orders.filter(isClosed);

  if (!orders.length) {
    return (
      <div className="page">
        <PageHeader title="Mis pedidos" back={false} />
        <EmptyState icon={Package} title="Aún no tienes pedidos" text="Cuando compres, aquí verás en qué va cada pedido." />
      </div>
    );
  }

  const Row = ({ o }) => {
    const b = getBusiness(o.businessId) ?? UNAVAILABLE_BUSINESS;
    return (
      <Link to={`/pedidos/${o.id}`} className="card order-row">
        <Img src={b.cover} alt="" />
        <div className="order-row-info">
          <strong className="t-label-lg">{b.name}</strong>
          <span className="t-body-sm muted">
            {o.id} · {o.createdAt}
          </span>
          <span className={`status-chip status-${o.status}`}>{stepLabel(o.status)}</span>
        </div>
        <div className="order-row-end">
          <span className="t-label-lg tnum">{money(orderTotal(o))}</span>
          <ChevronRight size={18} className="muted" />
        </div>
      </Link>
    );
  };

  return (
    <div className="page">
      <PageHeader title="Mis pedidos" back={false} />
      {active.length > 0 && (
        <section>
          <h2 className="t-label-sm muted list-label">En curso</h2>
          <div className="stack">
            {active.map((o) => (
              <Row key={o.id} o={o} />
            ))}
          </div>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h2 className="t-label-sm muted list-label">Anteriores</h2>
          <div className="stack">
            {past.map((o) => (
              <Row key={o.id} o={o} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function OrderDetail() {
  usePrivatePage('Detalle del pedido');
  const { id } = useParams();
  const { myOrders, advanceOrder } = useApp();
  const { getBusiness, getProduct } = useCatalog();
  const [startChat, opening] = useStartChat();
  const order = myOrders.find((o) => o.id === id);
  const courier = useOrderCourier(order);
  if (!order) return <Navigate to="/pedidos" replace />;

  const business = getBusiness(order.businessId) ?? UNAVAILABLE_BUSINESS;
  const address = order.address;
  const cancelled = order.status === 'cancelado';
  const currentIdx = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const done = isClosed(order);

  return (
    <div className="page">
      <PageHeader title={`Pedido ${order.id}`} subtitle={`${business.name} · ${order.createdAt}`} />

      <div className="checkout-layout">
        <div className="stack">
          <section className="card">
            <h2 className="t-headline-sm card-title">{order.status === 'entregado' ? 'Pedido entregado' : stepLabel(order.status)}</h2>
            {cancelled ? (
              <div className="notice warn">
                <CircleX size={18} />
                <p className="t-body-sm">
                  El negocio no pudo atender este pedido. Te devolvemos el dinero al mismo medio de pago ({order.method}).
                </p>
              </div>
            ) : (
            <ol className="timeline">
              {ORDER_STEPS.map((s, i) => (
                <li key={s.key} className={i < currentIdx ? 'done' : i === currentIdx ? 'current' : ''}>
                  <span className="timeline-dot">{i <= currentIdx && <Check size={14} />}</span>
                  <span className="t-label-lg">{s.label}</span>
                </li>
              ))}
            </ol>
            )}
            {!done && DEMO_MODE && (
              <button className="btn btn-ghost btn-sm demo-btn" onClick={() => advanceOrder(order.id)}>
                Avanzar estado (solo demo)
              </button>
            )}
          </section>

          {courier && !cancelled && (
            <section className="card courier-card">
              <Img src={courier.avatar} alt="" />
              <div>
                <p className="t-label-sm muted">Tu domiciliario</p>
                <strong className="t-label-lg">{courier.name}</strong>
                <span className="t-body-sm muted">{courier.vehicle}</span>
                <span className="verified-courier t-body-sm">
                  <ShieldCheck size={14} /> Domiciliario identificado de Choco Plaza
                </span>
              </div>
            </section>
          )}

          <section className="card">
            <h2 className="t-headline-sm card-title">Productos</h2>
            <ul className="order-items t-body-md">
              {order.items.map((it) => {
                // Pedidos reales: nombre y opción copiados al pagar. Demo: se buscan en el catálogo.
                const p = getProduct(it.productId);
                const name = it.productName ?? p?.name;
                const label = it.variantLabel ?? p?.variants?.find((x) => x.id === it.variantId)?.label;
                return (
                  <li key={`${it.productId}-${it.variantId}`}>
                    <span>
                      {it.qty} × {name} {label && <span className="muted">({label})</span>}
                    </span>
                    <span className="tnum">{money(it.price * it.qty)}</span>
                  </li>
                );
              })}
              <li className="muted">
                <span>Domicilio</span>
                <span className="tnum">{money(order.deliveryFee)}</span>
              </li>
              <li className="grand">
                <span>Total pagado con {order.method}</span>
                <span className="tnum">{money(orderTotal(order))}</span>
              </li>
            </ul>
          </section>
        </div>

        <aside className="stack">
          <section className="card">
            <h2 className="t-label-lg card-title">
              <MapPin size={16} /> Entrega en {address.label}
            </h2>
            <p className="t-body-sm muted">
              {address.line}
              {address.reference && ` · ${address.reference}`}
            </p>
          </section>
          <button className="btn btn-secondary btn-block" onClick={() => startChat(order.businessId)} disabled={opening}>
            <MessageCircle size={18} /> Escribir a {business.name}
          </button>
        </aside>
      </div>
    </div>
  );
}
