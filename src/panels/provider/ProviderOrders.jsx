import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Bike, ChevronRight, CircleX, Package } from 'lucide-react';
import { getProduct } from '../../data/mock';
import { useOrderCourier } from '../../state/useOrderCourier';
import { COMMISSION_RATE } from '../../data/panelMock';
import { money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { EmptyState, PageHeader } from '../../components/ui';
import { StatusChip } from '../shared';
import { orderCommission, orderSubtotal } from '../orderMath';
import { useProvider } from './ProviderRoot';

const TABS = [
  { id: 'nuevos', label: 'Nuevos', match: (s) => s === 'pagado' },
  { id: 'curso', label: 'En curso', match: (s) => ['en_preparacion', 'listo', 'asignado', 'en_camino'].includes(s) },
  { id: 'cerrados', label: 'Cerrados', match: (s) => ['entregado', 'cancelado'].includes(s) },
];

export function ProviderOrderList() {
  const { myOrders } = useProvider();
  const [tab, setTab] = useState('nuevos');
  const current = TABS.find((t) => t.id === tab);
  const list = myOrders.filter((o) => current.match(o.status));

  return (
    <div className="page">
      <PageHeader title="Pedidos" back={false} />
      <div className="chips" role="tablist">
        {TABS.map((t) => {
          const n = myOrders.filter((o) => t.match(o.status)).length;
          return (
            <button key={t.id} role="tab" aria-selected={t.id === tab} className={`chip ${t.id === tab ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label} ({n})
            </button>
          );
        })}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Package} title="Nada por aquí" text="Cuando entren pedidos los verás en esta lista." />
      ) : (
        <div className="card list-card">
          {list.map((o) => (
            <Link key={o.id} to={`/proveedor/pedidos/${o.id}`} className="list-row">
              <span className="list-row-main">
                <strong className="t-label-lg">
                  {o.id} · {o.customer.name}
                </strong>
                <span className="t-body-sm muted">
                  {o.createdAt} · {money(orderSubtotal(o))}
                </span>
              </span>
              <StatusChip status={o.status} />
              <ChevronRight size={18} className="muted" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProviderOrderDetail() {
  const { id } = useParams();
  const { myOrders } = useProvider();
  const { changeOrderStatus, showToast } = useApp();
  const order = myOrders.find((o) => o.id === id);
  const courier = useOrderCourier(order);
  if (!order) return <Navigate to="/proveedor/pedidos" replace />;

  const subtotal = orderSubtotal(order);
  const commission = orderCommission(order);

  const set = async (status, text) => {
    const r = await changeOrderStatus(order, status);
    showToast({ text: r.error ?? text });
  };

  return (
    <div className="page">
      <PageHeader title={`Pedido ${order.id}`} subtitle={`${order.customer.name} · ${order.createdAt}`} action={<StatusChip status={order.status} />} />

      <div className="checkout-layout">
        <div className="stack">
          <section className="card">
            <h2 className="t-headline-sm card-title">Qué preparar</h2>
            <ul className="prep-list">
              {order.items.map((it) => {
                const p = getProduct(it.productId);
                const name = it.productName ?? p?.name;
                const label = it.variantLabel ?? p?.variants?.find((x) => x.id === it.variantId)?.label;
                const optionName = p?.optionName ?? 'Opción';
                return (
                  <li key={`${it.productId}-${it.variantId}`}>
                    <span className="prep-qty tnum">{it.qty}×</span>
                    <span>
                      <strong className="t-label-lg">{name}</strong>
                      <span className="t-body-sm muted">
                        {optionName}: {label}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card">
            <h2 className="t-headline-sm card-title">Lo que recibes</h2>
            <dl className="totals">
              <div>
                <dt>Venta (pagada con {order.method})</dt>
                <dd className="tnum">{money(subtotal)}</dd>
              </div>
              <div>
                <dt>Comisión Choco Plaza ({Math.round(COMMISSION_RATE * 100)} %)</dt>
                <dd className="tnum">−{money(commission)}</dd>
              </div>
              <div className="grand">
                <dt>Recibes en tu liquidación</dt>
                <dd className="tnum">{money(subtotal - commission)}</dd>
              </div>
            </dl>
            <p className="t-body-sm muted">El domicilio lo cobra Choco Plaza y lo paga al domiciliario. El porcentaje de comisión es de ejemplo.</p>
          </section>
        </div>

        <aside className="stack">
          <section className="card stack">
            {order.status === 'pagado' && (
              <>
                <p className="t-body-md">Este pedido ya está pagado. Acéptalo para empezar a prepararlo.</p>
                <button className="btn btn-primary btn-block" onClick={() => set('en_preparacion', 'Pedido aceptado')}>
                  Aceptar y preparar
                </button>
                <button
                  className="btn btn-ghost btn-block"
                  onClick={() => {
                    if (window.confirm('¿Seguro que no puedes atender este pedido? Le devolveremos el dinero al cliente.')) {
                      set('cancelado', 'Pedido cancelado. Se reembolsa al cliente.');
                    }
                  }}
                >
                  <CircleX size={18} /> No puedo atenderlo
                </button>
              </>
            )}
            {order.status === 'en_preparacion' && (
              <>
                <p className="t-body-md">Cuando el pedido esté empacado, márcalo como listo y se lo ofrecemos a los domiciliarios.</p>
                <button className="btn btn-primary btn-block" onClick={() => set('listo', 'Buscando domiciliario…')}>
                  <Package size={18} /> Marcar como listo
                </button>
              </>
            )}
            {order.status === 'listo' && (
              <p className="t-body-md">
                <strong>Buscando domiciliario.</strong> Te avisamos cuando uno acepte y venga a recoger.
              </p>
            )}
            {courier && ['asignado', 'en_camino', 'entregado'].includes(order.status) && (
              <div className="courier-mini">
                <Bike size={20} />
                <span>
                  <strong className="t-label-lg">{courier.name}</strong>
                  <span className="t-body-sm muted">
                    {order.status === 'asignado' ? 'Va en camino a recoger' : order.status === 'en_camino' ? 'Ya recogió el pedido' : 'Entregó el pedido'}
                  </span>
                </span>
              </div>
            )}
            {order.status === 'cancelado' && <p className="t-body-md">Pedido cancelado. El dinero se le devuelve al cliente.</p>}
          </section>
          <section className="card">
            <h2 className="t-label-lg card-title">Entrega</h2>
            <p className="t-body-sm muted">
              {order.address.line}
              {order.address.reference && ` · ${order.address.reference}`}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
