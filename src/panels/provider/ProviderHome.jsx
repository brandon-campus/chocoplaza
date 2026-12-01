import { Link } from 'react-router-dom';
import { ChevronRight, Eye, ImagePlus, Package, Plus, Store, Wallet } from 'lucide-react';
import { greeting, money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { StatTile, StatusChip, Switch } from '../shared';
import { orderTotal } from '../orderMath';
import { useProvider } from './ProviderRoot';

export default function ProviderHome() {
  const { business, setOpen, myOrders, stats, catalog } = useProvider();
  const { changeOrderStatus, showToast } = useApp();
  const newOrders = myOrders.filter((o) => o.status === 'pagado');
  const inProgress = myOrders.filter((o) => ['en_preparacion', 'listo', 'asignado'].includes(o.status));

  return (
    <div className="page">
      <div className="panel-hero card">
        <div>
          <p className="t-label-sm muted">{greeting()}</p>
          <h1 className="t-headline-md">{business.name}</h1>
        </div>
        <Switch
          checked={business.open}
          onChange={async (open) => {
            const r = await setOpen(open);
            showToast({ text: r.error ?? (open ? 'Tu negocio aparece abierto y recibe pedidos' : 'Tu negocio aparece cerrado') });
          }}
          label={business.open ? 'Recibiendo pedidos' : 'Cerrado'}
        />
      </div>

      <div className="stat-grid">
        <StatTile icon={Wallet} label="Ventas de hoy" value={money(stats.salesToday)} hint="Pagadas en Choco Plaza" />
        <StatTile icon={Package} label="Pedidos de hoy" value={stats.ordersToday} />
        <StatTile icon={Eye} label="Vistas de historias" value={stats.storyViews} hint="Últimas 24 horas" />
        <StatTile icon={Store} label="Visitas al perfil" value={stats.profileVisits ?? '—'} hint={stats.profileVisits === null ? 'Disponible pronto' : 'Últimos 7 días'} />
      </div>

      {(catalog.length === 0 || !business.cover) && (
        <section className="card getting-started">
          <h2 className="t-headline-sm">Primeros pasos</h2>
          <p className="t-body-sm muted">Completa esto para que los compradores encuentren tu negocio.</p>
          <ul className="checklist">
            <li className={business.cover ? 'done' : ''}>
              <Link to="/proveedor/negocio">Sube la foto de portada de tu negocio</Link>
            </li>
            <li className={business.description ? 'done' : ''}>
              <Link to="/proveedor/negocio">Escribe una descripción y tus horarios</Link>
            </li>
            <li className={catalog.length > 0 ? 'done' : ''}>
              <Link to="/proveedor/catalogo/nuevo">Agrega tu primer producto</Link>
            </li>
          </ul>
        </section>
      )}

      <section>
        <div className="section-header">
          <h2 className="t-headline-sm">Pedidos nuevos</h2>
          <Link to="/proveedor/pedidos" className="link t-label-lg">
            Ver todos
          </Link>
        </div>
        {newOrders.length === 0 ? (
          <p className="card t-body-md muted">No tienes pedidos nuevos. Te avisamos con una notificación cuando llegue uno.</p>
        ) : (
          <div className="stack">
            {newOrders.map((o) => (
              <div key={o.id} className="card new-order">
                <div className="new-order-info">
                  <strong className="t-label-lg">
                    {o.id} · {o.customer.name}
                  </strong>
                  <span className="t-body-sm muted">
                    {o.items.reduce((s, i) => s + i.qty, 0)} productos · {money(orderTotal(o))} · {o.createdAt}
                  </span>
                  <StatusChip status={o.status} />
                </div>
                <div className="new-order-actions">
                  <Link to={`/proveedor/pedidos/${o.id}`} className="btn btn-ghost btn-sm">
                    Ver detalle
                  </Link>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={async () => {
                      const r = await changeOrderStatus(o, 'en_preparacion');
                      showToast({ text: r.error ?? `Pedido ${o.id} aceptado` });
                    }}
                  >
                    Aceptar y preparar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {inProgress.length > 0 && (
        <section>
          <h2 className="t-headline-sm">En curso</h2>
          <div className="card list-card">
            {inProgress.map((o) => (
              <Link key={o.id} to={`/proveedor/pedidos/${o.id}`} className="list-row">
                <span className="list-row-main">
                  <strong className="t-label-lg">
                    {o.id} · {o.customer.name}
                  </strong>
                  <StatusChip status={o.status} />
                </span>
                <ChevronRight size={18} className="muted" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="t-headline-sm">Accesos rápidos</h2>
        <div className="quick-grid">
          <Link to="/proveedor/catalogo/nuevo" className="card quick-card">
            <Plus size={22} /> Agregar producto
          </Link>
          <Link to="/proveedor/historias" className="card quick-card">
            <ImagePlus size={22} /> Publicar historia
          </Link>
          <Link to="/proveedor/pagos" className="card quick-card">
            <Wallet size={22} /> Ver mis pagos
          </Link>
        </div>
      </section>
    </div>
  );
}
