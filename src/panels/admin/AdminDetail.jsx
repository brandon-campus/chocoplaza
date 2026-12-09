// Fichas del administrador: todo sobre un negocio, un domiciliario o un comprador, con sus acciones y "Ver como".
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bike, Eye, ExternalLink, Loader2, Package, ShieldCheck, ShoppingBag, Store, Users, Wallet } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { useCatalog } from '../../state/Catalog';
import { useViewAs } from '../../auth/ViewAs';
import { EmptyState, PageHeader } from '../../components/ui';
import { StatTile, Switch } from '../shared';
import { toProduct } from '../provider/providerData';
import { useRealAdmin } from './AdminReal';
import { DailyChart, DispatchTimes, ExportButton, MoneyTiles, PeriodPicker, StatsLoader } from './AdminStats';
import { PLAN_NAMES, STATUS, VERIFICATION, fmtDate, fmtDateTime, periodLabel, useAdminStats, usePeriod } from './adminShared';

const ORDER_COLUMNS = 'id, code, created_at, status, business_id, courier_id, customer_name, subtotal, delivery_fee, commission, total';

/** Carga una consulta de Supabase cuando cambia `key` y la vuelve a pedir con reload(). */
function useQuery(run, key) {
  const [state, setState] = useState({ loading: true, data: [] });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    run().then(({ data, error }) => {
      if (!cancelled) setState({ loading: false, data: error ? [] : data ?? [] });
    });
    return () => {
      cancelled = true;
    };
    // La consulta depende solo de `key` (el id de la ficha); `run` es una función nueva en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

function VerificationTag({ value }) {
  return <span className={`tag ${value === 'verificado' ? 'tag-ok' : value === 'pendiente' ? 'tag-warn' : ''}`}>{VERIFICATION[value]}</span>;
}

/** Botón "Ver como": abre el panel real del actor en solo lectura. */
function ViewAsButton({ kind, id, name }) {
  const { start } = useViewAs();
  const navigate = useNavigate();
  return (
    <button
      className="btn btn-primary btn-sm"
      onClick={() => {
        start({ kind, id, name });
        navigate(kind === 'negocio' ? '/proveedor' : '/domiciliario');
      }}
    >
      <Eye size={16} /> Ver como {kind}
    </button>
  );
}

function InfoList({ items }) {
  return (
    <dl className="info-list">
      {items
        .filter(([, v]) => v !== undefined)
        .map(([label, value]) => (
          <div key={label}>
            <dt className="t-label-md muted">{label}</dt>
            <dd className="t-body-md">{value || <span className="muted">—</span>}</dd>
          </div>
        ))}
    </dl>
  );
}

/** Tabla de pedidos recientes, con links a negocio y domiciliario. */
function OrdersTable({ orders, hide = [] }) {
  const { businessName, profileName } = useRealAdmin();
  if (!orders.length) return <p className="t-body-md muted">Todavía no hay pedidos.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Pedido</th>
            {!hide.includes('negocio') && <th>Negocio</th>}
            {!hide.includes('cliente') && <th>Cliente</th>}
            {!hide.includes('domiciliario') && <th>Domiciliario</th>}
            <th className="num">Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>
                <strong>{o.code}</strong>
                <div className="t-body-sm muted">{fmtDateTime(o.created_at)}</div>
              </td>
              {!hide.includes('negocio') && (
                <td>
                  <Link to={`/admin/negocios/${o.business_id}`} className="link-plain">
                    {businessName(o.business_id)}
                  </Link>
                </td>
              )}
              {!hide.includes('cliente') && <td>{o.customer_name || '—'}</td>}
              {!hide.includes('domiciliario') && (
                <td>
                  {o.courier_id ? (
                    <Link to={`/admin/domiciliarios/${o.courier_id}`} className="link-plain">
                      {profileName(o.courier_id)}
                    </Link>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              )}
              <td className="num">{money(o.total)}</td>
              <td>
                <span className={`status-chip status-${o.status}`}>{STATUS[o.status]}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NotFound({ what, back }) {
  return (
    <div className="page">
      <PageHeader title={`${what} no encontrado`} />
      <EmptyState icon={Users} title={`No encontramos este ${what.toLowerCase()}`} action={<Link to={back} className="btn btn-primary">Volver</Link>} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Negocio
// ---------------------------------------------------------------------------

export function RealAdminBusinessDetail() {
  const { id } = useParams();
  const { businesses, payouts, profileName, update } = useRealAdmin();
  const { getCategory } = useCatalog();
  const { showToast } = useApp();
  const [period, setPeriod] = usePeriod('30');
  const stats = useAdminStats(period, { businessId: id });
  const products = useQuery(
    () => supabase.from('products').select('*, product_variants(*)').eq('business_id', id).order('sort').order('created_at'),
    id,
  );
  const orders = useQuery(() => supabase.from('orders').select(ORDER_COLUMNS).eq('business_id', id).order('created_at', { ascending: false }).limit(30), id);

  const b = businesses.find((x) => x.id === id);
  if (!b) return <NotFound what="Negocio" back="/admin/negocios" />;
  const category = getCategory(b.category);
  const myPayouts = payouts.filter((p) => p.business_id === id);

  const toggleProduct = async (p, active) => {
    const { error } = await supabase.from('products').update({ is_active: active }).eq('id', p.id);
    showToast({ text: error ? 'No pudimos guardar el cambio.' : active ? `${p.name} visible en la tienda` : `${p.name} oculto de la tienda` });
    if (!error) products.reload();
  };

  return (
    <div className="page">
      <PageHeader
        title={b.name}
        subtitle={`${category?.name ?? b.category}${b.subcategory ? ` · ${b.subcategory}` : ''} · ${b.zone || 'Sin zona'}`}
        action={<ViewAsButton kind="negocio" id={b.id} name={b.name} />}
      />

      <div className="admin-two">
        <section className="card">
          <h2 className="t-headline-sm card-title">
            <Store size={18} /> Datos del negocio
          </h2>
          <InfoList
            items={[
              ['Responsable', b.owner_id ? profileName(b.owner_id) : 'Sin dueño asignado'],
              ['Teléfono', b.phone],
              ['Dirección', b.address],
              ['Horario', b.hours],
              ['Tiempo de entrega', category?.checkout ? b.delivery_time : undefined],
              ['Registro', fmtDate(b.created_at)],
            ]}
          />
          {b.verification === 'verificado' && (
            <Link to={`/negocio/${b.id}`} className="link t-label-lg detail-link" target="_blank">
              <ExternalLink size={16} /> Ver perfil público
            </Link>
          )}
        </section>

        <section className="card stack">
          <h2 className="t-headline-sm card-title">
            <ShieldCheck size={18} /> Control
          </h2>
          <div className="control-row">
            <span className="t-label-lg">Estado</span>
            <VerificationTag value={b.verification} />
          </div>
          <div className="control-row">
            <span className="t-label-lg">Plan</span>
            <select
              className="input input-sm"
              value={b.plan}
              onChange={(e) => update('businesses', { id: b.id }, { plan: e.target.value }, `Plan de ${b.name}: ${PLAN_NAMES[e.target.value]}`)}
              aria-label={`Plan de ${b.name}`}
            >
              {Object.entries(PLAN_NAMES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="control-row">
            <span className="t-label-lg">Abierto ahora</span>
            <Switch
              checked={b.is_open}
              onChange={(open) => update('businesses', { id: b.id }, { is_open: open }, open ? `${b.name} aparece abierto` : `${b.name} aparece cerrado`)}
              label={<span className="sr-only">Abierto</span>}
            />
          </div>
          <div className="row-actions control-actions">
            {b.verification === 'pendiente' && (
              <>
                <button className="btn btn-ghost btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'rechazado' }, `${b.name} rechazado`)}>
                  Rechazar
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'verificado' }, `${b.name} verificado. Ya puede vender.`)}>
                  <ShieldCheck size={16} /> Verificar
                </button>
              </>
            )}
            {b.verification === 'verificado' && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => window.confirm(`¿Suspender ${b.name}? Deja de aparecer en la app.`) && update('businesses', { id: b.id }, { verification: 'suspendido' }, `${b.name} suspendido`)}
              >
                Suspender
              </button>
            )}
            {(b.verification === 'suspendido' || b.verification === 'rechazado') && (
              <button className="btn btn-primary btn-sm" onClick={() => update('businesses', { id: b.id }, { verification: 'verificado' }, `${b.name} activado`)}>
                Activar
              </button>
            )}
          </div>
        </section>
      </div>

      <div className="section-bar">
        <h2 className="t-headline-sm">Movimientos · {periodLabel(period)}</h2>
        <ExportButton period={period} filter={{ businessId: id }} />
      </div>
      <PeriodPicker period={period} setPeriod={setPeriod} />
      <StatsLoader state={stats}>
        {(data) => (
          <>
            <MoneyTiles data={data} />
            <div className="stats-two">
              <DailyChart data={data} />
              <DispatchTimes data={data} />
            </div>
          </>
        )}
      </StatsLoader>

      <section className="card">
        <h2 className="t-headline-sm card-title">
          <ShoppingBag size={18} /> Productos ({products.data.length})
        </h2>
        {products.loading ? (
          <Loader2 size={24} className="spin" aria-label="Cargando" />
        ) : products.data.length === 0 ? (
          <p className="t-body-md muted">Este negocio todavía no cargó productos.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precios</th>
                  <th>Visible</th>
                </tr>
              </thead>
              <tbody>
                {products.data.map((row) => {
                  const p = toProduct(row);
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.name}</strong>
                        {row.unit && <div className="t-body-sm muted">Por {row.unit}</div>}
                      </td>
                      <td className="t-body-sm">
                        {p.variants.length
                          ? p.variants.map((v) => `${v.label}: ${money(v.price)}`).join(' · ')
                          : row.base_price
                            ? `${row.price_from ? 'Desde ' : ''}${money(row.base_price)}`
                            : '—'}
                      </td>
                      <td>
                        <Switch checked={p.active} onChange={(on) => toggleProduct(p, on)} label={<span className="sr-only">Visible</span>} />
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
        <h2 className="t-headline-sm card-title">
          <Package size={18} /> Últimos pedidos
        </h2>
        {orders.loading ? <Loader2 size={24} className="spin" aria-label="Cargando" /> : <OrdersTable orders={orders.data} hide={['negocio']} />}
      </section>

      <section className="card">
        <h2 className="t-headline-sm card-title">
          <Wallet size={18} /> Liquidaciones
        </h2>
        {myPayouts.length === 0 ? (
          <p className="t-body-md muted">Sin liquidaciones todavía.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Período</th>
                  <th className="num">Ventas</th>
                  <th className="num">Comisión</th>
                  <th className="num">A transferir</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {myPayouts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {fmtDate(p.period_start)} – {fmtDate(p.period_end)}
                    </td>
                    <td className="num">{money(p.gross)}</td>
                    <td className="num">{money(p.commission)}</td>
                    <td className="num">
                      <strong>{money(p.net)}</strong>
                    </td>
                    <td>{p.status === 'pagada' ? <span className="tag tag-ok">Transferida</span> : <span className="tag tag-warn">Pendiente</span>}</td>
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

// ---------------------------------------------------------------------------
// Domiciliario
// ---------------------------------------------------------------------------

const COURIER_STAGES = [
  { key: 'asignar', label: 'Esperar domiciliario', hint: 'Listo → asignado' },
  { key: 'recoger', label: 'Recoger', hint: 'Asignado → en camino' },
  { key: 'entregar', label: 'Llevar al cliente', hint: 'En camino → entregado' },
];

export function RealAdminCourierDetail() {
  const { id } = useParams();
  const { couriers, profiles, update } = useRealAdmin();
  const [period, setPeriod] = usePeriod('30');
  const stats = useAdminStats(period, { courierId: id });
  const orders = useQuery(() => supabase.from('orders').select(ORDER_COLUMNS).eq('courier_id', id).order('created_at', { ascending: false }).limit(30), id);

  const c = couriers.find((x) => x.profile_id === id);
  const p = profiles.find((x) => x.id === id);
  if (!c || !p) return <NotFound what="Domiciliario" back="/admin/usuarios" />;
  const name = p.full_name || 'Domiciliario';

  return (
    <div className="page">
      <PageHeader
        title={name}
        subtitle={`${c.vehicle || 'Sin vehículo'}${c.plate ? ` · ${c.plate}` : ''}`}
        action={<ViewAsButton kind="domiciliario" id={id} name={name} />}
      />

      <div className="admin-two">
        <section className="card">
          <h2 className="t-headline-sm card-title">
            <Bike size={18} /> Datos del domiciliario
          </h2>
          <InfoList
            items={[
              ['Celular', p.phone],
              ['Cédula', c.document_id],
              ['Vehículo', c.vehicle],
              ['Placa', c.plate],
              ['Registro', fmtDate(p.created_at)],
            ]}
          />
        </section>
        <section className="card stack">
          <h2 className="t-headline-sm card-title">
            <ShieldCheck size={18} /> Control
          </h2>
          <div className="control-row">
            <span className="t-label-lg">Estado</span>
            <VerificationTag value={c.verification} />
          </div>
          <div className="control-row">
            <span className="t-label-lg">Disponibilidad</span>
            <span className={`tag ${c.is_available ? 'tag-ok' : ''}`}>{c.is_available ? 'Disponible' : 'No disponible'}</span>
          </div>
          <div className="row-actions control-actions">
            {c.verification === 'verificado' ? (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => window.confirm(`¿Suspender a ${name}? Deja de recibir pedidos.`) && update('couriers', { profile_id: id }, { verification: 'suspendido', is_available: false }, 'Domiciliario suspendido')}
              >
                Suspender
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => update('couriers', { profile_id: id }, { verification: 'verificado' }, 'Domiciliario verificado')}>
                <ShieldCheck size={16} /> Verificar
              </button>
            )}
          </div>
        </section>
      </div>

      <div className="section-bar">
        <h2 className="t-headline-sm">Entregas · {periodLabel(period)}</h2>
        <ExportButton period={period} filter={{ courierId: id }} />
      </div>
      <PeriodPicker period={period} setPeriod={setPeriod} />
      <StatsLoader state={stats}>
        {(data) => (
          <>
            <MoneyTiles data={data} courier />
            <div className="stats-two">
              <DailyChart data={data} metrics={[{ key: 'pedidos', label: 'Pedidos', valueLabel: 'Pedidos', format: String }]} />
              <DispatchTimes data={data} stages={COURIER_STAGES} />
            </div>
          </>
        )}
      </StatsLoader>

      <section className="card">
        <h2 className="t-headline-sm card-title">
          <Package size={18} /> Últimos pedidos
        </h2>
        {orders.loading ? <Loader2 size={24} className="spin" aria-label="Cargando" /> : <OrdersTable orders={orders.data} hide={['domiciliario']} />}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comprador
// ---------------------------------------------------------------------------

const NOT_SALES = ['pendiente_pago', 'cancelado', 'reembolsado'];

export function RealAdminBuyerDetail() {
  const { id } = useParams();
  const { profiles, proUsers } = useRealAdmin();
  const orders = useQuery(() => supabase.from('orders').select(ORDER_COLUMNS).eq('buyer_id', id).order('created_at', { ascending: false }).limit(200), id);

  const u = profiles.find((x) => x.id === id);
  if (!u) return <NotFound what="Comprador" back="/admin/usuarios" />;
  const sales = orders.data.filter((o) => !NOT_SALES.includes(o.status));
  const spent = sales.reduce((s, o) => s + o.total, 0);

  return (
    <div className="page">
      <PageHeader title={u.full_name || 'Comprador'} subtitle={`Comprador desde ${fmtDate(u.created_at)}`} />
      <div className="stat-grid four">
        <StatTile icon={ShoppingBag} label="Pedidos" value={sales.length} hint={`${orders.data.length - sales.length} cancelados o sin pagar`} />
        <StatTile icon={Wallet} label="Gasto total" value={money(spent)} />
        <StatTile icon={Package} label="Ticket promedio" value={money(sales.length ? Math.round(spent / sales.length) : 0)} />
        <StatTile icon={Users} label="Suscripción" value={proUsers.has(id) ? 'PRO' : 'Gratuita'} hint={u.phone || 'Sin celular'} />
      </div>
      <section className="card">
        <h2 className="t-headline-sm card-title">
          <Package size={18} /> Pedidos
        </h2>
        {orders.loading ? <Loader2 size={24} className="spin" aria-label="Cargando" /> : <OrdersTable orders={orders.data} hide={['cliente']} />}
      </section>
    </div>
  );
}
