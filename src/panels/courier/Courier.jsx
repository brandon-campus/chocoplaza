import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { READ_ONLY_TEXT, useViewingAs } from '../../auth/ViewAs';
import { supabase } from '../../lib/supabase';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Bike, Check, ChevronRight, History, Home, MapPin, Navigation, Package, Phone, Store, Wallet } from 'lucide-react';
import { DEMO_COURIER_ID, getCourier } from '../../data/mock';
import { useCatalog } from '../../state/Catalog';
import { money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { EmptyState, PageHeader } from '../../components/ui';
import PanelLayout from '../PanelLayout';
import { StatTile, Switch } from '../shared';

const CourierContext = createContext(null);
const mapsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address}, Quibdó, Chocó`)}`;
const itemCount = (o) => o.items.reduce((s, i) => s + i.qty, 0);

export function CourierRoot() {
  const { orders, courierAvailable, setCourierAvailable, showToast } = useApp();
  const { profile } = useAuth();
  // Admin en "Ver como": el panel real de ese domiciliario, en solo lectura
  const viewing = useViewingAs('domiciliario');
  const isReal = profile?.role === 'domiciliario' || Boolean(viewing);
  const courierId = viewing ? viewing.id : profile?.id;
  const [rejected, setRejected] = useState([]);
  const [realAvailable, setRealAvailable] = useState(null);

  // Con cuenta real, la disponibilidad se lee y se guarda en Supabase (tabla couriers)
  useEffect(() => {
    if (!isReal) return;
    supabase
      .from('couriers')
      .select('is_available')
      .eq('profile_id', courierId)
      .maybeSingle()
      .then(({ data }) => setRealAvailable(Boolean(data?.is_available)));
  }, [isReal, courierId]);

  const available = isReal ? Boolean(realAvailable) : courierAvailable;
  const setAvailable = async (value) => {
    if (viewing) return showToast({ text: READ_ONLY_TEXT });
    if (!isReal) return setCourierAvailable(value);
    const { error } = await supabase.from('couriers').update({ is_available: value }).eq('profile_id', courierId);
    if (error) showToast({ text: 'No pudimos cambiar tu disponibilidad.' });
    else setRealAvailable(value);
  };

  const myId = isReal ? courierId : DEMO_COURIER_ID;
  const me = viewing
    ? { name: viewing.name || 'Domiciliario', avatar: null }
    : isReal
      ? { name: profile.full_name || 'Domiciliario', avatar: profile.avatar_url }
      : getCourier(DEMO_COURIER_ID);
  // Con cuenta real los pedidos llegan con las fases 5 y 6 (orders está vacío)
  const active = orders.find((o) => o.courierId === myId && ['asignado', 'en_camino'].includes(o.status));
  const offers = orders.filter((o) => o.status === 'listo' && !o.courierId && !rejected.includes(o.id));

  const nav = [
    { to: '/domiciliario', label: 'Inicio', icon: Home, end: true, count: offers.length },
    { to: '/domiciliario/entrega', label: 'Entrega en curso', short: 'En curso', icon: Bike, count: active ? 1 : 0 },
    { to: '/domiciliario/historial', label: 'Historial', icon: History },
  ];

  return (
    <CourierContext.Provider value={{ me, myId, active, offers, available, setAvailable, reject: (id) => setRejected((r) => [...r, id]) }}>
      <PanelLayout variant="courier" label="Domiciliario" nav={nav} user={{ name: me.name, role: 'Domiciliario', avatar: me.avatar }} />
    </CourierContext.Provider>
  );
}

const useCourier = () => useContext(CourierContext);

export function CourierHome() {
  const { me, active, offers, available: courierAvailable, setAvailable: setCourierAvailable } = useCourier();
  const { getBusiness } = useCatalog();

  return (
    <div className="page">
      <section className={`card availability ${courierAvailable ? 'on' : ''}`}>
        <div>
          <p className="t-label-sm muted">Hola, {me.name.split(' ')[0]}</p>
          <h1 className="t-headline-sm">{courierAvailable ? 'Estás disponible' : 'No estás disponible'}</h1>
          <p className="t-body-sm muted">{courierAvailable ? 'Te llegan pedidos para entregar.' : 'Actívate para recibir pedidos.'}</p>
        </div>
        <Switch checked={courierAvailable} onChange={setCourierAvailable} label={<span className="sr-only">Disponible</span>} />
      </section>

      {active && (
        <Link to="/domiciliario/entrega" className="card active-banner">
          <Bike size={24} />
          <span>
            <strong className="t-label-lg">Tienes una entrega en curso</strong>
            <span className="t-body-sm">
              {active.id} · {active.status === 'asignado' ? `Recoger en ${getBusiness(active.businessId).name}` : `Entregar a ${active.customer.name}`}
            </span>
          </span>
          <ChevronRight size={20} />
        </Link>
      )}

      <section>
        <h2 className="t-headline-sm">Pedidos para entregar</h2>
        {!courierAvailable ? (
          <p className="card t-body-md muted">Actívate como disponible para ver los pedidos.</p>
        ) : offers.length === 0 ? (
          <EmptyState icon={Package} title="No hay pedidos por ahora" text="Cuando un negocio tenga un pedido listo, te aparece aquí." />
        ) : (
          <div className="stack">
            {offers.map((o) => {
              const b = getBusiness(o.businessId);
              return (
                <Link key={o.id} to={`/domiciliario/pedido/${o.id}`} className="card offer-card">
                  <div className="offer-top">
                    <strong className="t-label-lg">{o.id}</strong>
                    <span className="offer-pay tnum">{money(o.deliveryFee)}</span>
                  </div>
                  <div className="route">
                    <span className="route-point">
                      <Store size={16} /> <span className="t-body-sm">{b.name} · {b.zone}</span>
                    </span>
                    <span className="route-point">
                      <MapPin size={16} /> <span className="t-body-sm">{o.address.line}</span>
                    </span>
                  </div>
                  <span className="t-body-sm muted">{itemCount(o)} productos · ya pagado</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function CourierOffer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, changeOrderStatus, showToast } = useApp();
  const { getBusiness } = useCatalog();
  const { active, reject, myId } = useCourier();
  const order = orders.find((o) => o.id === id);
  if (!order || order.status !== 'listo' || order.courierId) return <Navigate to="/domiciliario" replace />;
  const b = getBusiness(order.businessId);

  return (
    <div className="page">
      <PageHeader title={`Pedido ${order.id}`} subtitle={`${itemCount(order)} productos · ya pagado por el cliente`} />
      <section className="card stack">
        <div className="route-step">
          <span className="route-badge">1</span>
          <div>
            <p className="t-label-sm muted">Recoger en</p>
            <strong className="t-label-lg">{b.name}</strong>
            <p className="t-body-sm muted">{b.address}</p>
          </div>
        </div>
        <div className="route-step">
          <span className="route-badge">2</span>
          <div>
            <p className="t-label-sm muted">Entregar a</p>
            <strong className="t-label-lg">{order.customer.name}</strong>
            <p className="t-body-sm muted">
              {order.address.line}
              {order.address.reference && ` · ${order.address.reference}`}
            </p>
          </div>
        </div>
      </section>
      <section className="card earning">
        <span className="t-label-lg">Ganas por esta entrega</span>
        <span className="stat-value tnum">{money(order.deliveryFee)}</span>
        <span className="t-body-sm muted">Valor de ejemplo: el pago a domiciliarios está por definir.</span>
      </section>
      {active && <p className="notice warn t-body-sm">Termina tu entrega en curso antes de aceptar otra.</p>}
      <div className="stack">
        <button
          className="btn btn-primary btn-block"
          disabled={Boolean(active)}
          onClick={async () => {
            const r = await changeOrderStatus(order, 'asignado', myId);
            if (r.error) {
              showToast({ text: r.error });
              return;
            }
            showToast({ text: 'Pedido aceptado. Ve a recogerlo.' });
            navigate('/domiciliario/entrega');
          }}
        >
          Aceptar pedido
        </button>
        <button
          className="btn btn-ghost btn-block"
          onClick={() => {
            reject(order.id);
            navigate('/domiciliario');
          }}
        >
          Rechazar
        </button>
      </div>
    </div>
  );
}

export function CourierDelivery() {
  const { active } = useCourier();
  const { changeOrderStatus, showToast } = useApp();
  const { getBusiness } = useCatalog();
  if (!active) {
    return (
      <div className="page">
        <PageHeader title="Entrega en curso" back={false} />
        <EmptyState
          icon={Bike}
          title="No tienes entregas en curso"
          text="Acepta un pedido desde el inicio."
          action={
            <Link to="/domiciliario" className="btn btn-primary">
              Ver pedidos
            </Link>
          }
        />
      </div>
    );
  }
  const b = getBusiness(active.businessId);
  const pickedUp = active.status === 'en_camino';

  return (
    <div className="page">
      <PageHeader title={`Entrega ${active.id}`} subtitle={pickedUp ? 'Paso 2 de 2: entregar al cliente' : 'Paso 1 de 2: recoger en el negocio'} back={false} />
      <section className={`card route-step big ${pickedUp ? 'done' : 'current'}`}>
        <span className="route-badge">{pickedUp ? <Check size={16} /> : '1'}</span>
        <div className="stack">
          <div>
            <p className="t-label-sm muted">Recoger en</p>
            <strong className="t-label-lg">{b.name}</strong>
            <p className="t-body-sm muted">{b.address}</p>
          </div>
          {!pickedUp && (
            <div className="route-actions">
              <a className="btn btn-ghost btn-sm" href={mapsUrl(b.address)} target="_blank" rel="noreferrer">
                <Navigation size={16} /> Cómo llegar
              </a>
              <a className="btn btn-ghost btn-sm" href={`tel:${b.phone.replace(/\s/g, '')}`}>
                <Phone size={16} /> Llamar
              </a>
            </div>
          )}
        </div>
      </section>
      <section className={`card route-step big ${pickedUp ? 'current' : ''}`}>
        <span className="route-badge">2</span>
        <div className="stack">
          <div>
            <p className="t-label-sm muted">Entregar a</p>
            <strong className="t-label-lg">{active.customer.name}</strong>
            <p className="t-body-sm muted">
              {active.address.line}
              {active.address.reference && ` · ${active.address.reference}`}
            </p>
          </div>
          {pickedUp && (
            <div className="route-actions">
              <a className="btn btn-ghost btn-sm" href={mapsUrl(active.address.line)} target="_blank" rel="noreferrer">
                <Navigation size={16} /> Cómo llegar
              </a>
              <a className="btn btn-ghost btn-sm" href={`tel:${active.customer.phone.replace(/\s/g, '')}`}>
                <Phone size={16} /> Llamar
              </a>
            </div>
          )}
        </div>
      </section>
      <p className="t-body-sm muted">El pedido ya está pagado. No cobres nada al cliente.</p>
      <div className="action-bar">
        {pickedUp ? (
          <button
            className="btn btn-primary btn-block"
            onClick={async () => {
              const r = await changeOrderStatus(active, 'entregado');
              showToast({ text: r.error ?? '¡Entrega completada!' });
            }}
          >
            <Check size={18} /> Entregué el pedido
          </button>
        ) : (
          <button
            className="btn btn-primary btn-block"
            onClick={async () => {
              const r = await changeOrderStatus(active, 'en_camino');
              showToast({ text: r.error ?? 'Pedido recogido. El cliente ve que vas en camino.' });
            }}
          >
            <Package size={18} /> Ya recogí el pedido
          </button>
        )}
      </div>
    </div>
  );
}

export function CourierHistory() {
  const { orders } = useApp();
  const { myId } = useCourier();
  const { getBusiness } = useCatalog();
  const delivered = orders.filter((o) => o.courierId === myId && o.status === 'entregado');
  const earned = delivered.reduce((s, o) => s + o.deliveryFee, 0);

  return (
    <div className="page">
      <PageHeader title="Historial de entregas" back={false} />
      <div className="stat-grid two">
        <StatTile icon={Package} label="Entregas" value={delivered.length} hint="Esta semana" />
        <StatTile icon={Wallet} label="Ganado" value={money(earned)} hint="Valor de ejemplo" />
      </div>
      <div className="card list-card">
        {delivered.map((o) => (
          <div key={o.id} className="list-row">
            <span className="list-row-main">
              <strong className="t-label-lg">
                {o.id} · {getBusiness(o.businessId).name}
              </strong>
              <span className="t-body-sm muted">
                {o.customer.name} · {o.createdAt}
              </span>
            </span>
            <span className="t-label-lg tnum">{money(o.deliveryFee)}</span>
          </div>
        ))}
        {delivered.length === 0 && <p className="list-row t-body-sm muted">Aún no tienes entregas.</p>}
      </div>
    </div>
  );
}
