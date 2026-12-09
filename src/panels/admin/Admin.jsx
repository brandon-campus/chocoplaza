import { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bike,
  Bot,
  Building2,
  LayoutDashboard,
  Palette,
  Megaphone,
  Package,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from 'lucide-react';
import { STATUS_LABELS, businesses, couriers, getBusiness, getCategory, getCourier, products, stories } from '../../data/mock';
import {
  COMMISSION_RATE,
  adminBuyers,
  adminKpis,
  adminPayoutCycle,
  assistantUsage,
  ordersPerDay,
  pendingBusinesses,
} from '../../data/panelMock';
import { money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { PageHeader } from '../../components/ui';
import PanelLayout from '../PanelLayout';
import { useAuth } from '../../auth/AuthProvider';
import { useViewAs } from '../../auth/ViewAs';
import { RealAdminStats } from './AdminStats';
import { RealAdminAppearance } from './AdminAppearance';
import { RealAdminBusinessDetail, RealAdminBuyerDetail, RealAdminCourierDetail } from './AdminDetail';
import {
  RealAdminBusinesses,
  RealAdminContent,
  RealAdminHome,
  RealAdminOrders,
  RealAdminPayments,
  RealAdminProvider,
  RealAdminUsers,
} from './AdminReal';
import BarChart from '../BarChart';
import { StatTile, StatusChip, Switch } from '../shared';
import { orderCommission, orderTotal } from '../orderMath';

const AdminContext = createContext(null);
const useAdmin = () => useContext(AdminContext);

function DemoAdminRoot() {
  const [bizState, setBizState] = useState(() => Object.fromEntries(businesses.map((b) => [b.id, { plan: b.plan, status: 'activo' }])));
  const [pending, setPending] = useState(pendingBusinesses);
  const [buyers, setBuyers] = useState(adminBuyers);
  const [courierList, setCourierList] = useState(() => couriers.map((c) => ({ ...c, status: c.verified ? 'activo' : 'pendiente' })));
  const [payouts, setPayouts] = useState(adminPayoutCycle.rows);
  const [promoIds, setPromoIds] = useState(() => products.filter((p) => p.variants?.some((v) => v.oldPrice)).map((p) => p.id));
  const [storyFlags, setStoryFlags] = useState({});

  const nav = [
    { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
    { to: '/admin/estadisticas', label: 'Estadísticas', icon: BarChart3 },
    { to: '/admin/negocios', label: 'Negocios', icon: Store, count: pending.length },
    { to: '/admin/usuarios', label: 'Usuarios y domiciliarios', icon: Users, count: courierList.filter((c) => c.status === 'pendiente').length },
    { to: '/admin/pedidos', label: 'Pedidos', icon: Package },
    { to: '/admin/pagos', label: 'Pagos y conciliación', icon: Wallet },
    { to: '/admin/contenido', label: 'Contenido', icon: Megaphone },
  ];

  const value = { bizState, setBizState, pending, setPending, buyers, setBuyers, courierList, setCourierList, payouts, setPayouts, promoIds, setPromoIds, storyFlags, setStoryFlags };

  return (
    <AdminContext.Provider value={value}>
      <PanelLayout variant="admin" label="Administración" nav={nav} user={{ name: 'Equipo Choco Plaza', role: 'Administrador' }} />
    </AdminContext.Provider>
  );
}

function DemoAdminHome() {
  const { orders } = useApp();
  const { pending, courierList } = useAdmin();
  const waiting = orders.filter((o) => o.status === 'listo' && !o.courierId);
  const pendingCouriers = courierList.filter((c) => c.status === 'pendiente');

  return (
    <div className="page">
      <PageHeader title="Resumen de la plataforma" subtitle="Semana del 5 al 11 de noviembre · datos de ejemplo" back={false} />
      <div className="stat-grid four">
        <StatTile icon={Store} label="Negocios activos" value={adminKpis.activeBusinesses} hint={`${pending.length} por verificar`} />
        <StatTile icon={Users} label="Compradores registrados" value={adminKpis.buyers} hint={`${adminKpis.proBuyers} con PRO`} />
        <StatTile icon={Wallet} label="Volumen de la semana" value={money(adminKpis.weekVolume)} hint="Ventas pagadas" />
        <StatTile icon={Building2} label="Comisión de la semana" value={money(adminKpis.weekCommission)} hint={`${Math.round(COMMISSION_RATE * 100)} % de ejemplo`} />
      </div>

      <div className="admin-two">
        <section className="card">
          <BarChart data={ordersPerDay} xKey="day" yKey="orders" title="Pedidos completados por día" valueLabel="Pedidos" />
        </section>

        <div className="stack">
          <section className="card">
            <h2 className="t-headline-sm card-title">
              <AlertTriangle size={18} className="icon-warn" /> Requiere atención
            </h2>
            <ul className="alert-list">
              {waiting.map((o) => (
                <li key={o.id}>
                  <Link to="/admin/pedidos" className="t-body-sm">
                    <strong>{o.id}</strong> listo en {getBusiness(o.businessId).name}, sin domiciliario
                  </Link>
                </li>
              ))}
              {pending.length > 0 && (
                <li>
                  <Link to="/admin/negocios" className="t-body-sm">
                    <strong>{pending.length} negocios</strong> esperan verificación
                  </Link>
                </li>
              )}
              {pendingCouriers.length > 0 && (
                <li>
                  <Link to="/admin/usuarios" className="t-body-sm">
                    <strong>{pendingCouriers.length} domiciliario</strong> por verificar
                  </Link>
                </li>
              )}
              {!waiting.length && !pending.length && !pendingCouriers.length && <li className="t-body-sm muted">Todo en orden.</li>}
            </ul>
          </section>

          <section className="card">
            <h2 className="t-headline-sm card-title">
              <Bot size={18} /> Asistente Choco
            </h2>
            <dl className="totals plain">
              <div>
                <dt>Conversaciones</dt>
                <dd className="tnum">{assistantUsage.conversations}</dd>
              </div>
              <div>
                <dt>Mensajes</dt>
                <dd className="tnum">{assistantUsage.messages.toLocaleString('es-CO')}</dd>
              </div>
              <div>
                <dt>Costo de la API</dt>
                <dd>{assistantUsage.costUsd}</dd>
              </div>
            </dl>
            <p className="t-body-sm muted">Lo más buscado: {assistantUsage.topQueries.join(', ')}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

function DemoAdminBusinesses() {
  const { bizState, setBizState, pending, setPending } = useAdmin();
  const { showToast } = useApp();
  const [tab, setTab] = useState(pending.length ? 'pendientes' : 'activos');
  const set = (id, changes) => setBizState({ ...bizState, [id]: { ...bizState[id], ...changes } });

  return (
    <div className="page">
      <PageHeader title="Negocios" back={false} />
      <div className="chips">
        <button className={`chip ${tab === 'activos' ? 'active' : ''}`} onClick={() => setTab('activos')}>
          Registrados ({businesses.length})
        </button>
        <button className={`chip ${tab === 'pendientes' ? 'active' : ''}`} onClick={() => setTab('pendientes')}>
          Por verificar ({pending.length})
        </button>
      </div>

      {tab === 'pendientes' ? (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Negocio</th>
                <th>Categoría</th>
                <th>Responsable</th>
                <th>Enviado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pending.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <div className="t-body-sm muted">{p.zone}</div>
                  </td>
                  <td>
                    {getCategory(p.category).name} · {p.sub}
                  </td>
                  <td>{p.owner}</td>
                  <td>{p.submitted}</td>
                  <td className="row-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setPending(pending.filter((x) => x.id !== p.id))}>
                      Rechazar
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setPending(pending.filter((x) => x.id !== p.id));
                        showToast({ text: `${p.name} verificado. Ya puede vender.` });
                      }}
                    >
                      <ShieldCheck size={16} /> Verificar
                    </button>
                  </td>
                </tr>
              ))}
              {pending.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No hay negocios por verificar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Negocio</th>
                <th>Categoría</th>
                <th>Verificado</th>
                <th>Plan</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {businesses.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{b.name}</strong>
                    <div className="t-body-sm muted">{b.zone}</div>
                  </td>
                  <td>{getCategory(b.category).name}</td>
                  <td>{b.verified ? <span className="tag tag-ok">Sí</span> : <span className="tag">No</span>}</td>
                  <td>
                    <select className="input input-sm" value={bizState[b.id].plan} onChange={(e) => set(b.id, { plan: e.target.value })} aria-label={`Plan de ${b.name}`}>
                      <option value="basico">Básico</option>
                      <option value="medio">Medio</option>
                      <option value="premium">Premium</option>
                    </select>
                  </td>
                  <td>
                    <Switch
                      checked={bizState[b.id].status === 'activo'}
                      onChange={(on) => set(b.id, { status: on ? 'activo' : 'suspendido' })}
                      label={bizState[b.id].status === 'activo' ? 'Activo' : 'Suspendido'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function DemoAdminUsers() {
  const { buyers, setBuyers, courierList, setCourierList } = useAdmin();
  const [tab, setTab] = useState('compradores');

  return (
    <div className="page">
      <PageHeader title="Usuarios y domiciliarios" back={false} />
      <div className="chips">
        <button className={`chip ${tab === 'compradores' ? 'active' : ''}`} onClick={() => setTab('compradores')}>
          Compradores ({buyers.length})
        </button>
        <button className={`chip ${tab === 'domiciliarios' ? 'active' : ''}`} onClick={() => setTab('domiciliarios')}>
          Domiciliarios ({courierList.length})
        </button>
      </div>

      {tab === 'compradores' ? (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Registro</th>
                <th className="num">Pedidos</th>
                <th>Suscripción</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {buyers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.phone}</td>
                  <td>{u.joined}</td>
                  <td className="num">{u.orders}</td>
                  <td>{u.pro ? <span className="tag tag-pro">PRO</span> : <span className="tag">Gratuita</span>}</td>
                  <td>
                    <Switch
                      checked={u.status === 'activo'}
                      onChange={(on) => setBuyers(buyers.map((x) => (x.id === u.id ? { ...x, status: on ? 'activo' : 'suspendido' } : x)))}
                      label={u.status === 'activo' ? 'Activo' : 'Suspendido'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Domiciliario</th>
                <th>Teléfono</th>
                <th>Vehículo</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {courierList.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.vehicle}</td>
                  <td>
                    {c.status === 'activo' && <span className="tag tag-ok">Verificado</span>}
                    {c.status === 'pendiente' && <span className="tag tag-warn">Documentos por revisar</span>}
                    {c.status === 'suspendido' && <span className="tag">Suspendido</span>}
                  </td>
                  <td className="row-actions">
                    {c.status === 'pendiente' ? (
                      <button className="btn btn-primary btn-sm" onClick={() => setCourierList(courierList.map((x) => (x.id === c.id ? { ...x, status: 'activo' } : x)))}>
                        <ShieldCheck size={16} /> Verificar
                      </button>
                    ) : (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setCourierList(courierList.map((x) => (x.id === c.id ? { ...x, status: x.status === 'activo' ? 'suspendido' : 'activo' } : x)))}
                      >
                        {c.status === 'activo' ? 'Suspender' : 'Reactivar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const STATUS_FILTERS = ['todos', 'pagado', 'en_preparacion', 'listo', 'asignado', 'en_camino', 'entregado', 'cancelado'];

function DemoAdminOrders() {
  const { orders, updateOrder, showToast } = useApp();
  const [filter, setFilter] = useState('todos');
  const list = filter === 'todos' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="page">
      <PageHeader title="Pedidos" subtitle="Vista global de todos los negocios" back={false} />
      <div className="chips">
        {STATUS_FILTERS.map((s) => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'todos' ? 'Todos' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>
      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Negocio</th>
              <th>Cliente</th>
              <th className="num">Total</th>
              <th className="num">Comisión</th>
              <th>Estado</th>
              <th>Domiciliario</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td>
                  <strong>{o.id}</strong>
                  <div className="t-body-sm muted">{o.createdAt}</div>
                </td>
                <td>{getBusiness(o.businessId).name}</td>
                <td>{o.customer.name}</td>
                <td className="num">{money(orderTotal(o))}</td>
                <td className="num">{money(orderCommission(o))}</td>
                <td>
                  <StatusChip status={o.status} />
                </td>
                <td>
                  {['listo', 'asignado'].includes(o.status) ? (
                    <select
                      className="input input-sm"
                      value={o.courierId ?? ''}
                      onChange={(e) => {
                        const courierId = e.target.value || undefined;
                        updateOrder(o.id, { courierId, status: courierId ? 'asignado' : 'listo' });
                        showToast({ text: courierId ? `${o.id} asignado a ${getCourier(courierId).name}` : `${o.id} vuelve a ofrecerse` });
                      }}
                      aria-label={`Domiciliario del pedido ${o.id}`}
                    >
                      <option value="">Sin asignar</option>
                      {couriers.filter((c) => c.verified).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  ) : o.courierId ? (
                    <span className="cell-icon">
                      <Bike size={14} /> {getCourier(o.courierId).name}
                    </span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DemoAdminPayments() {
  const { payouts, setPayouts } = useAdmin();
  const { showToast } = useApp();
  const rate = COMMISSION_RATE;
  const commission = (g) => Math.round(g * rate);
  const totals = payouts.reduce(
    (acc, r) => ({ gross: acc.gross + r.gross, commission: acc.commission + commission(r.gross), orders: acc.orders + r.orders, paid: acc.paid + (r.status === 'pagada' ? r.gross - commission(r.gross) : 0) }),
    { gross: 0, commission: 0, orders: 0, paid: 0 },
  );
  const toPay = totals.gross - totals.commission - totals.paid;
  const deliveries = totals.orders * 4000;
  const difference = adminPayoutCycle.gatewayCollected - (totals.gross + deliveries);

  return (
    <div className="page">
      <PageHeader title="Pagos y conciliación" subtitle={`Ciclo ${adminPayoutCycle.period}`} back={false} />
      <div className="stat-grid four">
        <StatTile label="Cobrado por la pasarela" value={money(adminPayoutCycle.gatewayCollected)} hint="Ventas + domicilios" />
        <StatTile label="Comisión Choco Plaza" value={money(totals.commission)} hint={`${Math.round(rate * 100)} % de ejemplo`} />
        <StatTile label="Ya liquidado a negocios" value={money(totals.paid)} />
        <StatTile label="Por liquidar" value={money(toPay)} />
      </div>

      <section className="card">
        <h2 className="t-headline-sm card-title">Liquidaciones del ciclo</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Negocio</th>
                <th className="num">Pedidos</th>
                <th className="num">Ventas</th>
                <th className="num">Comisión</th>
                <th className="num">A transferir</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((r) => {
                const b = getBusiness(r.businessId);
                return (
                  <tr key={r.businessId}>
                    <td>
                      <strong>{b.name}</strong>
                    </td>
                    <td className="num">{r.orders}</td>
                    <td className="num">{money(r.gross)}</td>
                    <td className="num">{money(commission(r.gross))}</td>
                    <td className="num">
                      <strong>{money(r.gross - commission(r.gross))}</strong>
                    </td>
                    <td>
                      {r.status === 'pagada' ? (
                        <span className="tag tag-ok">Transferida</span>
                      ) : (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            if (window.confirm(`¿Ya transferiste ${money(r.gross - commission(r.gross))} a ${b.name}?`)) {
                              setPayouts(payouts.map((x) => (x.businessId === r.businessId ? { ...x, status: 'pagada' } : x)));
                              showToast({ text: `Liquidación de ${b.name} marcada como pagada` });
                            }
                          }}
                        >
                          Marcar transferida
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 className="t-headline-sm card-title">Conciliación</h2>
        <dl className="totals">
          <div>
            <dt>Cobrado por la pasarela</dt>
            <dd className="tnum">{money(adminPayoutCycle.gatewayCollected)}</dd>
          </div>
          <div>
            <dt>Ventas de negocios</dt>
            <dd className="tnum">{money(totals.gross)}</dd>
          </div>
          <div>
            <dt>Domicilios ({totals.orders} × {money(4000)})</dt>
            <dd className="tnum">{money(deliveries)}</dd>
          </div>
          <div className="grand">
            <dt>Diferencia</dt>
            <dd className="tnum">{money(difference)}</dd>
          </div>
        </dl>
        <p className="t-body-sm muted">
          {difference === 0 ? 'Cuadra: todo lo cobrado corresponde a ventas y domicilios.' : 'Hay una diferencia por revisar.'} En la versión real
          las comisiones de la pasarela también se descuentan aquí.
        </p>
      </section>
    </div>
  );
}

function DemoAdminContent() {
  const { promoIds, setPromoIds, storyFlags, setStoryFlags } = useAdmin();
  const promoCandidates = products.filter((p) => p.variants?.some((v) => v.oldPrice));
  const setFlag = (id, flag) => setStoryFlags({ ...storyFlags, [id]: storyFlags[id] === flag ? undefined : flag });

  return (
    <div className="page">
      <PageHeader title="Contenido" subtitle="Lo que se muestra en el inicio del comprador" back={false} />
      <section className="card">
        <h2 className="t-headline-sm card-title">Promociones del día</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Negocio</th>
                <th className="num">Precio</th>
                <th>En el inicio</th>
              </tr>
            </thead>
            <tbody>
              {promoCandidates.map((p) => {
                const v = p.variants.find((x) => x.oldPrice);
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{getBusiness(p.businessId).name}</td>
                    <td className="num">
                      {money(v.price)} <span className="muted strike">{money(v.oldPrice)}</span>
                    </td>
                    <td>
                      <Switch
                        checked={promoIds.includes(p.id)}
                        onChange={(on) => setPromoIds(on ? [...promoIds, p.id] : promoIds.filter((x) => x !== p.id))}
                        label={promoIds.includes(p.id) ? 'Visible' : 'Oculta'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 className="t-headline-sm card-title">Historias de los negocios</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Negocio</th>
                <th>Texto</th>
                <th>Publicada</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {stories.map((s) => (
                <tr key={s.id} className={storyFlags[s.id] === 'oculta' ? 'row-muted' : ''}>
                  <td>
                    <strong>{getBusiness(s.businessId).name}</strong>
                    {storyFlags[s.id] === 'destacada' && <span className="tag tag-pro">Destacada</span>}
                  </td>
                  <td>{s.caption}</td>
                  <td>{s.time}</td>
                  <td className="row-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setFlag(s.id, 'destacada')}>
                      {storyFlags[s.id] === 'destacada' ? 'Quitar destacado' : 'Destacar'}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setFlag(s.id, 'oculta')}>
                      {storyFlags[s.id] === 'oculta' ? 'Mostrar' : 'Ocultar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Con una cuenta admin real se usan los datos de Supabase; los de ejemplo solo en el modo demo.
// ---------------------------------------------------------------------------
const useIsRealAdmin = () => useAuth().profile?.role === 'admin';

const REAL_NAV = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/estadisticas', label: 'Estadísticas', icon: BarChart3 },
  { to: '/admin/negocios', label: 'Negocios', icon: Store },
  { to: '/admin/usuarios', label: 'Usuarios y domiciliarios', icon: Users },
  { to: '/admin/pedidos', label: 'Pedidos', icon: Package },
  { to: '/admin/pagos', label: 'Pagos y conciliación', icon: Wallet },
  { to: '/admin/contenido', label: 'Moderación de contenido', short: 'Moderación', icon: Megaphone },
  { to: '/admin/apariencia', label: 'Apariencia y contenido', icon: Palette },
];

export function AdminRoot() {
  const { profile } = useAuth();
  const { active: viewingAs, stop: stopViewAs } = useViewAs();
  // Al volver al panel de admin se cierra el "Ver como" que haya quedado abierto. Se mira solo al montar,
  // para no cerrar el que se abre desde una ficha justo antes de navegar al otro panel.
  const [wasViewing] = useState(viewingAs);
  useEffect(() => {
    if (wasViewing) stopViewAs();
  }, [wasViewing, stopViewAs]);
  if (profile?.role !== 'admin') return <DemoAdminRoot />;
  return (
    <RealAdminProvider>
      <PanelLayout variant="admin" label="Administración" nav={REAL_NAV} user={{ name: profile.full_name || 'Administrador', role: 'Administrador' }} />
    </RealAdminProvider>
  );
}
export const AdminHome = () => (useIsRealAdmin() ? <RealAdminHome /> : <DemoAdminHome />);
export const AdminBusinesses = () => (useIsRealAdmin() ? <RealAdminBusinesses /> : <DemoAdminBusinesses />);
export const AdminUsers = () => (useIsRealAdmin() ? <RealAdminUsers /> : <DemoAdminUsers />);
export const AdminOrders = () => (useIsRealAdmin() ? <RealAdminOrders /> : <DemoAdminOrders />);
export const AdminPayments = () => (useIsRealAdmin() ? <RealAdminPayments /> : <DemoAdminPayments />);
export const AdminContent = () => (useIsRealAdmin() ? <RealAdminContent /> : <DemoAdminContent />);

/** Pantallas que solo existen con datos reales: en la demo se explica en vez de mostrar datos inventados. */
function RealOnly({ children }) {
  if (useIsRealAdmin()) return children;
  return (
    <div className="page">
      <PageHeader title="Disponible con cuenta de administrador" back={false} />
      <p className="card t-body-md muted">Las estadísticas, las fichas y la apariencia trabajan con los datos reales de la plataforma. Ingresa con una cuenta de administrador para verlas.</p>
    </div>
  );
}
export const AdminStats = () => <RealOnly><RealAdminStats /></RealOnly>;
export const AdminBusinessDetail = () => <RealOnly><RealAdminBusinessDetail /></RealOnly>;
export const AdminCourierDetail = () => <RealOnly><RealAdminCourierDetail /></RealOnly>;
export const AdminBuyerDetail = () => <RealOnly><RealAdminBuyerDetail /></RealOnly>;
export const AdminAppearance = () => <RealOnly><RealAdminAppearance /></RealOnly>;
