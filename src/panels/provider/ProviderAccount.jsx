import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, ExternalLink, Loader2, Repeat, Wallet } from 'lucide-react';
import { getCategory } from '../../data/mock';
import { COMMISSION_RATE, getPlan, plans } from '../../data/panelMock';
import { money } from '../../lib/format';
import { useAuth } from '../../auth/AuthProvider';
import { READ_ONLY_TEXT } from '../../auth/ViewAs';
import { useApp } from '../../state/AppState';
import { EmptyState, PageHeader } from '../../components/ui';
import { DEMO_MODE } from '../../lib/supabase';
import PhotoPicker from '../PhotoPicker';
import { Field, StatTile, Switch } from '../shared';
import { useProvider } from './ProviderRoot';

export function ProviderBusiness() {
  const { business, saveBusiness, uploadImage, isReal } = useProvider();
  const { showToast } = useApp();
  const [draft, setDraft] = useState(business);
  const [saving, setSaving] = useState(false);
  const category = getCategory(business.category);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const r = await saveBusiness(draft);
    setSaving(false);
    showToast({ text: r.error ?? 'Perfil actualizado' });
  };

  return (
    <form className="page" onSubmit={save}>
      <PageHeader
        title="Mi negocio"
        subtitle="Así te ven los compradores"
        back={false}
        action={
          // El perfil público de los negocios reales se conecta en la fase 4
          !isReal && (
            <Link to={`/negocio/${business.id}`} className="btn btn-ghost btn-sm">
              <ExternalLink size={16} /> Ver perfil público
            </Link>
          )
        }
      />
      <div className="checkout-layout">
        <div className="stack">
          <section className="card form-grid">
            <Field label="Nombre del negocio">
              <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label="Descripción">
              <textarea className="input" rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </Field>
            <Field label="Horarios" hint="Ej.: Lun a sáb · 6:00 a. m. – 6:00 p. m.">
              <input className="input" value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: e.target.value })} />
            </Field>
            <div className="form-row">
              <Field label="Dirección">
                <input className="input" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
              </Field>
              <Field label="Barrio o zona">
                <input className="input" value={draft.zone} onChange={(e) => setDraft({ ...draft, zone: e.target.value })} />
              </Field>
            </div>
            <Field label="Teléfono de contacto">
              <input className="input" inputMode="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            </Field>
          </section>
        </div>
        <aside className="stack">
          <section className="card form-grid">
            <span className="t-label-lg">Foto de portada</span>
            <PhotoPicker
              value={draft.cover}
              label="Sube una foto de tu local o tus productos"
              onFile={async (file) => {
                const r = await uploadImage(file, 'portada');
                if (r.error) showToast({ text: r.error });
                else setDraft((d) => ({ ...d, cover: r.url }));
              }}
            />
            <p className="t-body-sm muted">La portada se guarda al tocar “Guardar cambios”.</p>
          </section>
          <section className="card">
            <h2 className="t-label-lg card-title">Configurado al registrarte</h2>
            <dl className="totals plain">
              <div>
                <dt>Categoría</dt>
                <dd>
                  {category.name} · {business.sub}
                </dd>
              </div>
              <div>
                <dt>Unidad de venta</dt>
                <dd>{business.saleUnit ?? 'Presentación'}</dd>
              </div>
            </dl>
            <p className="t-body-sm muted">Para cambiarlos, escribe al equipo de Choco Plaza.</p>
          </section>
          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            {saving ? <Loader2 size={18} className="spin" /> : 'Guardar cambios'}
          </button>
        </aside>
      </div>
    </form>
  );
}

const fmtDate = (d) => new Date(d).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

export function ProviderPayments() {
  const { payouts: rows, isReal } = useProvider();
  // Las liquidaciones reales llegan de Supabase con otra forma
  const providerPayouts = isReal
    ? rows.map((p) => ({
        id: p.id.slice(0, 8).toUpperCase(),
        period: `${fmtDate(p.period_start)} – ${fmtDate(p.period_end)}`,
        orders: '—',
        gross: p.gross,
        status: p.status === 'pagada' ? 'pagada' : 'pendiente',
        date: p.paid_at ? `Pagada el ${fmtDate(p.paid_at)}` : 'Por pagar',
      }))
    : rows;
  const pending = providerPayouts.find((p) => p.status === 'pendiente') ?? providerPayouts[0];

  if (providerPayouts.length === 0) {
    return (
      <div className="page">
        <PageHeader title="Pagos" subtitle="Choco Plaza cobra tus ventas y te liquida cada semana" back={false} />
        <EmptyState
          icon={Wallet}
          title="Aún no tienes liquidaciones"
          text="Cuando vendas en Choco Plaza, aquí verás lo cobrado, la comisión y lo que te transferimos cada semana."
        />
      </div>
    );
  }
  const pct = Math.round(COMMISSION_RATE * 100);
  const net = (gross) => gross - Math.round(gross * COMMISSION_RATE);

  return (
    <div className="page">
      <PageHeader title="Pagos" subtitle="Choco Plaza cobra tus ventas y te liquida cada semana" back={false} />
      <div className="stat-grid">
        <StatTile label="Próxima liquidación" value={money(net(pending.gross))} hint={pending.date} />
        <StatTile label="Ventas cobradas esta semana" value={money(pending.gross)} hint={`${pending.orders} pedidos`} />
        <StatTile label="Comisión aplicada" value={money(Math.round(pending.gross * COMMISSION_RATE))} hint={`${pct} % de ejemplo`} />
      </div>
      <section>
        <h2 className="t-headline-sm">Liquidaciones</h2>
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Periodo</th>
                <th className="num">Pedidos</th>
                <th className="num">Ventas</th>
                <th className="num">Comisión</th>
                <th className="num">Recibes</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {providerPayouts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.period}</strong>
                    <div className="t-body-sm muted">{p.id}</div>
                  </td>
                  <td className="num">{p.orders}</td>
                  <td className="num">{money(p.gross)}</td>
                  <td className="num">−{money(Math.round(p.gross * COMMISSION_RATE))}</td>
                  <td className="num">
                    <strong>{money(net(p.gross))}</strong>
                  </td>
                  <td>
                    <span className={`status-chip ${p.status === 'pagada' ? 'status-entregado' : 'status-asignado'}`}>
                      {p.status === 'pagada' ? 'Pagada' : 'Pendiente'}
                    </span>
                    <div className="t-body-sm muted">{p.date}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="t-body-sm muted">El ciclo de liquidación y el porcentaje de comisión están por confirmar con el cliente.</p>
    </div>
  );
}

export function ProviderPlan() {
  const { business, catalog } = useProvider();
  const current = getPlan(business.plan);
  const active = catalog.filter((p) => p.active).length;

  return (
    <div className="page">
      <PageHeader title="Mi plan" back={false} />
      <section className="card plan-current">
        <p className="t-label-sm muted">Plan actual</p>
        <h2 className="t-headline-md">{current.name}</h2>
        <p className="t-body-md">
          Productos publicados: <strong>{active}</strong> {current.productLimit === null ? '(sin límite)' : `de ${current.productLimit}`}
        </p>
        {current.productLimit !== null && (
          <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={current.productLimit} aria-valuenow={active} aria-label="Productos usados">
            <span style={{ width: `${Math.min(100, (active / current.productLimit) * 100)}%` }} />
          </div>
        )}
      </section>
      <div className="plan-grid">
        {plans.map((p) => (
          <article key={p.id} className={`card plan-card ${p.id === current.id ? 'is-current' : ''}`}>
            <h3 className="t-headline-sm">{p.name}</h3>
            <p className="t-body-sm muted">{p.for}</p>
            <p className="t-label-lg">Precio por definir · más comisión por venta</p>
            <ul className="benefits-list t-body-sm">
              {p.features.map((f) => (
                <li key={f}>
                  <Check size={14} /> {f}
                </li>
              ))}
            </ul>
            {p.id === current.id ? (
              <span className="tag tag-ok">Tu plan</span>
            ) : (
              <button className="btn btn-ghost btn-sm">Solicitar cambio</button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

/** Envía el mismo correo que "¿Olvidaste tu contraseña?": el enlace abre /nueva-clave. */
function ChangePassword() {
  const { accountEmail, isReal, viewing } = useProvider();
  const { requestPasswordReset } = useAuth();
  const { showToast } = useApp();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (viewing) return showToast({ text: READ_ONLY_TEXT });
    if (!isReal) return showToast({ text: 'En la demo no hay una cuenta real para cambiar la contraseña.' });
    setSending(true);
    const error = await requestPasswordReset(accountEmail);
    setSending(false);
    if (error) return showToast({ text: error });
    setSent(true);
  };

  if (sent) {
    return (
      <p className="t-body-sm" role="status">
        Te enviamos un enlace a <strong>{accountEmail}</strong>. Ábrelo para crear tu contraseña nueva. Si no lo ves en unos minutos, mira en spam.
      </p>
    );
  }
  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={send} disabled={sending}>
      {sending && <Loader2 size={16} className="spin" />} Cambiar contraseña
    </button>
  );
}

export function ProviderSettings() {
  const { accountEmail, isReal } = useProvider();
  const [prefs, setPrefs] = useState({ orders: true, messages: true, payouts: true, sound: true });
  const toggle = (k) => (v) => setPrefs({ ...prefs, [k]: v });
  return (
    <div className="page">
      <PageHeader title="Configuración" back={false} />
      <section className="card form-grid">
        <h2 className="t-headline-sm">Notificaciones</h2>
        <Switch checked={prefs.orders} onChange={toggle('orders')} label="Cuando entra un pedido pagado" />
        <Switch checked={prefs.sound} onChange={toggle('sound')} label="Sonido para pedidos nuevos" />
        <Switch checked={prefs.messages} onChange={toggle('messages')} label="Cuando un cliente me escribe" />
        <Switch checked={prefs.payouts} onChange={toggle('payouts')} label="Cuando recibo una liquidación" />
      </section>
      <section className="card form-grid">
        <h2 className="t-headline-sm">Cuenta</h2>
        <Field label="Correo de acceso">
          <input className="input" value={accountEmail} readOnly />
        </Field>
        <Field label="Cuenta bancaria para liquidaciones" hint="Donde Choco Plaza te transfiere tus ventas. Se guarda con el módulo de pagos (fase 11).">
          <input
            className="input"
            placeholder="Banco · tipo de cuenta · número"
            defaultValue={isReal ? '' : 'Bancolombia · Ahorros · **** 4821'}
          />
        </Field>
        <ChangePassword />
      </section>
    </div>
  );
}

export function ProviderMore() {
  const { nav, isReal } = useProvider();
  return (
    <div className="page">
      <PageHeader title="Más opciones" back={false} />
      <nav className="card menu-list">
        {nav.slice(3).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <Icon size={20} /> {label} <ChevronRight size={18} />
          </Link>
        ))}
        {DEMO_MODE && !isReal && (
          <Link to="/demo">
            <Repeat size={20} /> Cambiar de rol (demo) <ChevronRight size={18} />
          </Link>
        )}
      </nav>
    </div>
  );
}
