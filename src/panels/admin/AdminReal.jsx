// Panel del administrador con datos reales de Supabase (las políticas RLS dejan al admin leer y moderar todo).
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bike,
  Bot,
  Building2,
  CheckCircle2,
  Images,
  Loader2,
  Megaphone,
  Package,
  ShieldCheck,
  Store,
  Type,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import welcomeImg from '../../assets/story_rio.jpg';
import { useAuth } from '../../auth/AuthProvider';
import { supabase } from '../../lib/supabase';
import { greeting, money } from '../../lib/format';
import { COMMISSION_RATE } from '../../data/panelMock';
import { useApp } from '../../state/AppState';
import { useCatalog } from '../../state/Catalog';
import { EmptyState, PageHeader } from '../../components/ui';
import BarChart from '../BarChart';
import { StatTile, Switch } from '../shared';
import { STATUS, VERIFICATION, fmtDate } from './adminShared';

const RealAdminContext = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useRealAdmin = () => useContext(RealAdminContext);

async function loadAll() {
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const [biz, profiles, couriers, orders, payouts, stories, subs, assistant] = await Promise.all([
    supabase.from('businesses').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, role, full_name, phone, created_at').order('created_at', { ascending: false }),
    supabase.from('couriers').select('*'),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('payouts').select('*').order('period_start', { ascending: false }),
    supabase.from('stories').select('*').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }),
    supabase.from('subscriptions').select('user_id, kind, status').eq('kind', 'pro'),
    supabase.from('assistant_messages').select('id', { count: 'exact', head: true }).gte('created_at', since),
  ]);
  const firstError = [biz, profiles, couriers, orders, payouts, stories, subs].find((r) => r.error);
  if (firstError) return { error: 'No pudimos cargar los datos del panel.' };
  return {
    businesses: biz.data,
    profiles: profiles.data,
    couriers: couriers.data,
    orders: orders.data,
    payouts: payouts.data,
    stories: stories.data,
    proUsers: new Set(subs.data.filter((s) => ['prueba', 'activa'].includes(s.status)).map((s) => s.user_id)),
    assistantMessages: assistant.count ?? 0,
    loadedAt: Date.now(),
  };
}

export function RealAdminProvider({ children }) {
  const { showToast } = useApp();
  const { reload: reloadCatalog } = useCatalog();
  const [data, setData] = useState(null);

  const reload = useCallback(async () => {
    setData(await loadAll());
  }, []);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    reload();
  }, [reload]);

  // En vivo: cada pedido nuevo o cambio de estado recarga el panel (agrupando ráfagas de cambios)
  useEffect(() => {
    let timer;
    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.eventType === 'INSERT' && payload.new?.code && payload.new.status !== 'pendiente_pago') showToast({ text: `Nuevo pedido ${payload.new.code}` });
        clearTimeout(timer);
        timer = setTimeout(reload, 1500);
      })
      .subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [reload, showToast]);

  /** Actualiza una fila y recarga; el catálogo público también se refresca (verificaciones, planes). */
  const update = async (table, match, changes, okText) => {
    const { error } = await supabase.from(table).update(changes).match(match);
    if (error) {
      showToast({ text: 'No pudimos guardar el cambio.' });
      return;
    }
    showToast({ text: okText });
    await reload();
    reloadCatalog();
  };

  if (!data) {
    return (
      <div className="page-loader">
        <Loader2 size={32} className="spin" aria-label="Cargando" />
      </div>
    );
  }
  if (data.error) return <p className="card">{data.error}</p>;

  const businessName = (id) => data.businesses.find((b) => b.id === id)?.name ?? '—';
  const profileName = (id) => data.profiles.find((p) => p.id === id)?.full_name || '—';

  return (
    <RealAdminContext.Provider value={{ ...data, update, reload, businessName, profileName }}>{children}</RealAdminContext.Provider>
  );
}

/** Pedidos de la semana y entregados por día, calculados respecto del momento en que se cargaron los datos. */
function weekStats(orders, loadedAt) {
  const weekAgo = loadedAt - 7 * 86400000;
  const weekOrders = orders.filter(
    (o) => new Date(o.created_at).getTime() > weekAgo && !['pendiente_pago', 'cancelado', 'reembolsado'].includes(o.status),
  );
  const perDay = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(loadedAt);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return {
      day: d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' }),
      orders: orders.filter((o) => o.status === 'entregado' && new Date(o.delivered_at ?? o.created_at).toDateString() === d.toDateString()).length,
    };
  });
  return { weekOrders, perDay };
}

const NOT_SALES = ['pendiente_pago', 'cancelado', 'reembolsado'];

/** Hace cuánto pasó algo, respecto del momento de la carga. */
function ago(iso, now) {
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  if (min < 1440) return `hace ${Math.round(min / 60)} h`;
  return fmtDate(iso);
}

/** Lo último que pasó en la plataforma: pedidos, entregas y registros. */
function recentActivity({ orders, businesses, profiles, businessName }) {
  const items = [];
  for (const o of orders.slice(0, 40)) {
    if (o.status === 'pendiente_pago') continue;
    items.push({ id: `o${o.id}`, at: o.created_at, icon: Package, to: '/admin/pedidos', text: <>Pedido <strong>{o.code}</strong> en {businessName(o.business_id)} · {money(o.subtotal)}</> });
    if (o.status === 'entregado' && o.delivered_at)
      items.push({ id: `d${o.id}`, at: o.delivered_at, icon: CheckCircle2, ok: true, to: '/admin/pedidos', text: <>Pedido <strong>{o.code}</strong> entregado</> });
  }
  for (const b of businesses.slice(0, 15))
    items.push({ id: `b${b.id}`, at: b.created_at, icon: Store, to: `/admin/negocios/${b.id}`, text: <>Se registró el negocio <strong>{b.name}</strong></> });
  for (const p of profiles.slice(0, 30)) {
    if (p.role === 'domiciliario')
      items.push({ id: `p${p.id}`, at: p.created_at, icon: Bike, to: `/admin/domiciliarios/${p.id}`, text: <>Nuevo domiciliario <strong>{p.full_name || 'sin nombre'}</strong></> });
    else if (p.role === 'comprador')
      items.push({ id: `p${p.id}`, at: p.created_at, icon: UserPlus, to: `/admin/compradores/${p.id}`, text: <>Nuevo comprador <strong>{p.full_name || 'sin nombre'}</strong></> });
  }
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
}

export function RealAdminHome() {
  const data = useRealAdmin();
  const { businesses, profiles, couriers, orders, assistantMessages, proUsers, loadedAt } = data;
  const { profile } = useAuth();
  const pendingBiz = businesses.filter((b) => b.verification === 'pendiente');
  const pendingCouriers = couriers.filter((c) => c.verification === 'pendiente');
  const buyers = profiles.filter((p) => p.role === 'comprador');
  const { weekOrders, perDay } = weekStats(orders, loadedAt);
  const volume = weekOrders.reduce((s, o) => s + o.subtotal, 0);
  const commission = weekOrders.reduce((s, o) => s + o.commission, 0);
  const waiting = orders.filter((o) => o.status === 'listo' && !o.courier_id);
  const inProgress = orders.filter((o) => ['pagado', 'en_preparacion', 'listo', 'asignado', 'en_camino'].includes(o.status));

  // Ventas de hoy contra las de ayer
  const day = (offset) => new Date(loadedAt - offset * 86400000).toDateString();
  const salesOn = (d) => orders.filter((o) => !NOT_SALES.includes(o.status) && new Date(o.created_at).toDateString() === d).reduce((s, o) => s + o.subtotal, 0);
  const today = salesOn(day(0));
  const yesterday = salesOn(day(1));
  const change = yesterday > 0 ? Math.round(((today - yesterday) / yesterday) * 100) : null;

  const firstName = (profile?.full_name ?? '').split(' ')[0];
  const activity = recentActivity(data);
  const quick = [
    { to: '/admin/negocios', icon: ShieldCheck, title: 'Verificar negocios', text: 'Revisa y aprueba a los que esperan', count: pendingBiz.length },
    { to: '/admin/usuarios', icon: Bike, title: 'Domiciliarios', text: 'Verifica, suspende o mira su panel', count: pendingCouriers.length },
    { to: '/admin/apariencia#portada', icon: Images, title: 'Fotos de portada', text: 'Sube imágenes de la región' },
    { to: '/admin/apariencia#textos', icon: Type, title: 'Textos de la app', text: 'Bienvenida, Choco y banners' },
    { to: '/admin/apariencia#anuncio', icon: Megaphone, title: 'Publicar un anuncio', text: 'Una barra para toda la app' },
    { to: '/admin/estadisticas', icon: BarChart3, title: 'Estadísticas', text: 'Ventas, despachos y exportar' },
  ];

  return (
    <div className="page">
      <section className="admin-welcome" style={{ '--welcome-img': `url(${welcomeImg})` }}>
        <div>
          <p className="t-label-md">{greeting(new Date(loadedAt))}</p>
          <h1 className="t-headline-lg">{firstName ? `Hola, ${firstName}` : 'Hola'}. Así va la plataforma ahora.</h1>
          <div className="live-strip" aria-live="polite">
            <span className="live-pill">
              <span className="live-dot" aria-hidden="true" /> En vivo
            </span>
            <span className="live-pill">
              <Package size={14} /> {inProgress.length} en curso
            </span>
            <span className={`live-pill ${waiting.length ? 'warn' : ''}`}>
              <Bike size={14} /> {waiting.length} sin domiciliario
            </span>
            <span className="live-pill">
              <Wallet size={14} /> Hoy {money(today)}
              {change !== null && (
                <span className={change >= 0 ? 'up' : 'down'}>
                  {change >= 0 ? '▲' : '▼'} {Math.abs(change)} % vs ayer
                </span>
              )}
            </span>
          </div>
        </div>
        <Link to="/admin/estadisticas" className="btn btn-ghost btn-sm">
          <BarChart3 size={16} /> Ver estadísticas
        </Link>
      </section>

      <div className="quick-actions">
        {quick.map(({ to, icon: Icon, title, text, count }) => (
          <Link key={to} to={to} className="card quick-action">
            <span className="quick-action-icon">
              <Icon size={20} />
            </span>
            <span>
              <strong className="t-label-lg">{title}</strong>
              <span className="t-body-sm muted">{text}</span>
            </span>
            {count > 0 && <span className="count">{count}</span>}
          </Link>
        ))}
      </div>

      <div className="stat-grid four">
        <StatTile icon={Store} label="Negocios verificados" value={businesses.filter((b) => b.verification === 'verificado').length} hint={`${pendingBiz.length} por verificar`} />
        <StatTile icon={Users} label="Compradores registrados" value={buyers.length} hint={`${proUsers.size} con PRO`} />
        <StatTile icon={Wallet} label="Volumen de la semana" value={money(volume)} hint={`${weekOrders.length} pedidos`} />
        <StatTile icon={Building2} label="Comisión de la semana" value={money(commission)} />
      </div>
      <div className="admin-two">
        <div className="stack">
          <section className="card">
            {perDay.some((d) => d.orders > 0) ? (
              <BarChart data={perDay} xKey="day" yKey="orders" title="Pedidos entregados por día" valueLabel="Pedidos" />
            ) : (
              <>
                <h2 className="t-headline-sm">Pedidos entregados por día</h2>
                <p className="t-body-md muted">Todavía no hay pedidos entregados. El gráfico aparece con los primeros pedidos.</p>
              </>
            )}
          </section>
          <section className="card">
            <h2 className="t-headline-sm card-title">
              <Activity size={18} /> Actividad reciente
            </h2>
            {activity.length === 0 ? (
              <p className="t-body-sm muted">Todavía no hay movimiento.</p>
            ) : (
              <ul className="activity-list">
                {activity.map((a) => (
                  <li key={a.id} className="activity-new">
                    <span className={`activity-icon ${a.ok ? 'ok' : ''}`}>
                      <a.icon size={14} />
                    </span>
                    <Link to={a.to} className="activity-text t-body-sm link-plain">
                      {a.text}
                    </Link>
                    <span className="t-body-sm muted">{ago(a.at, loadedAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <div className="stack">
          <section className="card">
            <h2 className="t-headline-sm card-title">
              <AlertTriangle size={18} className="icon-warn" /> Requiere atención
            </h2>
            <ul className="alert-list">
              {pendingBiz.length > 0 && (
                <li>
                  <Link to="/admin/negocios" className="t-body-sm">
                    <strong>{pendingBiz.length} negocio{pendingBiz.length > 1 ? 's' : ''}</strong> por verificar
                  </Link>
                </li>
              )}
              {pendingCouriers.length > 0 && (
                <li>
                  <Link to="/admin/usuarios" className="t-body-sm">
                    <strong>{pendingCouriers.length} domiciliario{pendingCouriers.length > 1 ? 's' : ''}</strong> por verificar
                  </Link>
                </li>
              )}
              {waiting.map((o) => (
                <li key={o.id}>
                  <Link to="/admin/pedidos" className="t-body-sm">
                    <strong>{o.code}</strong> listo y sin domiciliario
                  </Link>
                </li>
              ))}
              {!pendingBiz.length && !pendingCouriers.length && !waiting.length && <li className="t-body-sm muted">Todo en orden.</li>}
            </ul>
          </section>
          <section className="card">
            <h2 className="t-headline-sm card-title">
              <Bot size={18} /> Asistente Choco
            </h2>
            <p className="t-body-md">
              <strong className="tnum">{assistantMessages}</strong> mensajes en los últimos 7 días
            </p>
            <Link to="/admin/apariencia#textos" className="t-body-sm link-plain">
              Cambiar el saludo de Choco
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export function RealAdminBusinesses() {
  const { businesses, profileName, update } = useRealAdmin();
  const pending = businesses.filter((b) => b.verification === 'pendiente');
  const [tab, setTab] = useState(pending.length ? 'pendientes' : 'todos');
  const list = tab === 'pendientes' ? pending : businesses;

  return (
    <div className="page">
      <PageHeader title="Negocios" back={false} />
      <div className="chips">
        <button className={`chip ${tab === 'pendientes' ? 'active' : ''}`} onClick={() => setTab('pendientes')}>
          Por verificar ({pending.length})
        </button>
        <button className={`chip ${tab === 'todos' ? 'active' : ''}`} onClick={() => setTab('todos')}>
          Todos ({businesses.length})
        </button>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Store} title="No hay negocios por verificar" text="Cuando un negocio se registre, aparece aquí para revisarlo." />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Negocio</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Plan</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>
                    <Link to={`/admin/negocios/${b.id}`} className="link-plain">
                      <strong>{b.name}</strong>
                    </Link>
                    <div className="t-body-sm muted">
                      {b.subcategory || b.category} · {b.zone || 'Sin barrio'} · {b.phone || 'Sin teléfono'}
                    </div>
                  </td>
                  <td>{b.owner_id ? profileName(b.owner_id) : <span className="muted">Sin dueño (dato inicial)</span>}</td>
                  <td>
                    <span className={`tag ${b.verification === 'verificado' ? 'tag-ok' : b.verification === 'pendiente' ? 'tag-warn' : ''}`}>
                      {VERIFICATION[b.verification]}
                    </span>
                  </td>
                  <td>
                    <select
                      className="input input-sm"
                      value={b.plan}
                      onChange={(e) => update('businesses', { id: b.id }, { plan: e.target.value }, `Plan de ${b.name} actualizado`)}
                      aria-label={`Plan de ${b.name}`}
                    >
                      <option value="basico">Básico</option>
                      <option value="medio">Medio</option>
                      <option value="premium">Premium</option>
                    </select>
                  </td>
                  <td className="row-actions">
                    {b.verification === 'pendiente' && (
                      <>
                        <button className="btn btn-ghost btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'rechazado' }, `${b.name} rechazado`)}>
                          Rechazar
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => update('businesses', { id: b.id }, { verification: 'verificado' }, `${b.name} verificado. Ya puede vender.`)}
                        >
                          <ShieldCheck size={16} /> Verificar
                        </button>
                      </>
                    )}
                    {b.verification === 'verificado' && (
                      <button className="btn btn-ghost btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'suspendido' }, `${b.name} suspendido`)}>
                        Suspender
                      </button>
                    )}
                    {(b.verification === 'suspendido' || b.verification === 'rechazado') && (
                      <button className="btn btn-ghost btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'verificado' }, `${b.name} activado`)}>
                        Activar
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

export function RealAdminUsers() {
  const { profiles, couriers, orders, proUsers, update } = useRealAdmin();
  const [tab, setTab] = useState('compradores');
  const buyers = profiles.filter((p) => p.role === 'comprador');
  const courierRows = couriers.map((c) => ({ ...c, profile: profiles.find((p) => p.id === c.profile_id) }));

  return (
    <div className="page">
      <PageHeader title="Usuarios y domiciliarios" back={false} />
      <div className="chips">
        <button className={`chip ${tab === 'compradores' ? 'active' : ''}`} onClick={() => setTab('compradores')}>
          Compradores ({buyers.length})
        </button>
        <button className={`chip ${tab === 'domiciliarios' ? 'active' : ''}`} onClick={() => setTab('domiciliarios')}>
          Domiciliarios ({courierRows.length})
        </button>
      </div>
      {tab === 'compradores' ? (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Celular</th>
                <th>Registro</th>
                <th className="num">Pedidos</th>
                <th>Suscripción</th>
              </tr>
            </thead>
            <tbody>
              {buyers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <Link to={`/admin/compradores/${u.id}`} className="link-plain">
                      <strong>{u.full_name || '—'}</strong>
                    </Link>
                  </td>
                  <td>{u.phone || '—'}</td>
                  <td>{fmtDate(u.created_at)}</td>
                  <td className="num">{orders.filter((o) => o.buyer_id === u.id).length}</td>
                  <td>{proUsers.has(u.id) ? <span className="tag tag-pro">PRO</span> : <span className="tag">Gratuita</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : courierRows.length === 0 ? (
        <EmptyState icon={Users} title="No hay domiciliarios registrados" />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Domiciliario</th>
                <th>Cédula</th>
                <th>Vehículo</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {courierRows.map((c) => (
                <tr key={c.profile_id}>
                  <td>
                    <Link to={`/admin/domiciliarios/${c.profile_id}`} className="link-plain">
                      <strong>{c.profile?.full_name || '—'}</strong>
                    </Link>
                    <div className="t-body-sm muted">{c.profile?.phone}</div>
                  </td>
                  <td>{c.document_id || '—'}</td>
                  <td>
                    {c.vehicle}
                    {c.plate && ` · ${c.plate}`}
                  </td>
                  <td>
                    <span className={`tag ${c.verification === 'verificado' ? 'tag-ok' : c.verification === 'pendiente' ? 'tag-warn' : ''}`}>
                      {VERIFICATION[c.verification]}
                    </span>
                    {c.verification === 'verificado' && <div className="t-body-sm muted">{c.is_available ? 'Disponible' : 'No disponible'}</div>}
                  </td>
                  <td className="row-actions">
                    {c.verification === 'verificado' ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => update('couriers', { profile_id: c.profile_id }, { verification: 'suspendido' }, 'Domiciliario suspendido')}>
                        Suspender
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => update('couriers', { profile_id: c.profile_id }, { verification: 'verificado' }, 'Domiciliario verificado')}
                      >
                        <ShieldCheck size={16} /> Verificar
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

export function RealAdminOrders() {
  const { orders, businessName, profileName } = useRealAdmin();
  return (
    <div className="page">
      <PageHeader title="Pedidos" subtitle="Vista global de todos los negocios" back={false} />
      {orders.length === 0 ? (
        <EmptyState icon={Store} title="Todavía no hay pedidos" text="Los pedidos pagados aparecen aquí cuando se conecte la pasarela (fase 5)." />
      ) : (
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
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.code}</strong>
                    <div className="t-body-sm muted">{fmtDate(o.created_at)}</div>
                  </td>
                  <td>
                    <Link to={`/admin/negocios/${o.business_id}`} className="link-plain">
                      {businessName(o.business_id)}
                    </Link>
                  </td>
                  <td>{o.customer_name || '—'}</td>
                  <td className="num">{money(o.total)}</td>
                  <td className="num">{money(o.commission)}</td>
                  <td>
                    <span className={`status-chip status-${o.status}`}>{STATUS[o.status]}</span>
                  </td>
                  <td>
                    {o.courier_id ? (
                      <Link to={`/admin/domiciliarios/${o.courier_id}`} className="link-plain">
                        {profileName(o.courier_id)}
                      </Link>
                    ) : (
                      <span className="muted">—</span>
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

export function RealAdminPayments() {
  const { payouts, businessName, update } = useRealAdmin();
  const pending = payouts.filter((p) => p.status === 'pendiente');
  return (
    <div className="page">
      <PageHeader title="Pagos y conciliación" back={false} />
      {payouts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Todavía no hay liquidaciones"
          text={`Se generan por ciclo a partir de los pedidos entregados (fase 11). Comisión de ejemplo: ${Math.round(COMMISSION_RATE * 100)} %.`}
        />
      ) : (
        <>
          <div className="stat-grid">
            <StatTile label="Por transferir" value={money(pending.reduce((s, p) => s + p.net, 0))} hint={`${pending.length} liquidaciones`} />
            <StatTile label="Comisión del período" value={money(payouts.reduce((s, p) => s + p.commission, 0))} />
          </div>
          <div className="card table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Negocio</th>
                  <th>Período</th>
                  <th className="num">Ventas</th>
                  <th className="num">Comisión</th>
                  <th className="num">A transferir</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/admin/negocios/${p.business_id}`} className="link-plain">
                        <strong>{businessName(p.business_id)}</strong>
                      </Link>
                    </td>
                    <td>
                      {fmtDate(p.period_start)} – {fmtDate(p.period_end)}
                    </td>
                    <td className="num">{money(p.gross)}</td>
                    <td className="num">{money(p.commission)}</td>
                    <td className="num">
                      <strong>{money(p.net)}</strong>
                    </td>
                    <td>
                      {p.status === 'pagada' ? (
                        <span className="tag tag-ok">Transferida</span>
                      ) : (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            if (window.confirm(`¿Ya transferiste ${money(p.net)} a ${businessName(p.business_id)}?`)) {
                              update('payouts', { id: p.id }, { status: 'pagada', paid_at: new Date().toISOString() }, 'Liquidación marcada como pagada');
                            }
                          }}
                        >
                          Marcar transferida
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export function RealAdminContent() {
  const { stories, businessName, update } = useRealAdmin();
  const { products, getBusiness } = useCatalog();
  const promos = products.filter((p) => p.variants?.some((v) => v.oldPrice));

  return (
    <div className="page">
      <PageHeader title="Contenido" subtitle="Lo que se muestra en el inicio del comprador" back={false} />
      <section className="card">
        <h2 className="t-headline-sm card-title">Promociones del día</h2>
        <p className="t-body-sm muted">Aparecen solas los productos que el negocio publica con precio anterior (descuento).</p>
        {promos.length === 0 ? (
          <p className="t-body-md muted">Ningún negocio tiene productos en promoción.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Negocio</th>
                  <th className="num">Precio</th>
                </tr>
              </thead>
              <tbody>
                {promos.map((p) => {
                  const v = p.variants.find((x) => x.oldPrice);
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.name}</strong>
                      </td>
                      <td>{getBusiness(p.businessId)?.name}</td>
                      <td className="num">
                        {money(v.price)} <span className="muted strike">{money(v.oldPrice)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card">
        <h2 className="t-headline-sm card-title">Historias vigentes</h2>
        {stories.length === 0 ? (
          <p className="t-body-md muted">No hay historias publicadas en las últimas 24 horas.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Negocio</th>
                  <th>Texto</th>
                  <th>Destacada</th>
                  <th>Visible</th>
                </tr>
              </thead>
              <tbody>
                {stories.map((s) => (
                  <tr key={s.id} className={s.is_hidden ? 'row-muted' : ''}>
                    <td>
                      <strong>{businessName(s.business_id)}</strong>
                    </td>
                    <td>{s.caption || '—'}</td>
                    <td>
                      <Switch
                        checked={s.is_featured}
                        onChange={(on) => update('stories', { id: s.id }, { is_featured: on }, on ? 'Historia destacada' : 'Historia sin destacar')}
                        label={<span className="sr-only">Destacada</span>}
                      />
                    </td>
                    <td>
                      <Switch
                        checked={!s.is_hidden}
                        onChange={(on) => update('stories', { id: s.id }, { is_hidden: !on }, on ? 'Historia visible' : 'Historia oculta')}
                        label={<span className="sr-only">Visible</span>}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
