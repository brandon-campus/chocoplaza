// Estadísticas del administrador: dinero, despachos y rankings del período, calculados en el servidor (admin_stats).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bike, Clock, Download, Loader2, Package, Receipt, ShoppingBag, TrendingUp, Users, Wallet, CheckCircle2 } from 'lucide-react';
import { money } from '../../lib/format';
import { useApp } from '../../state/AppState';
import { useCatalog } from '../../state/Catalog';
import { PageHeader } from '../../components/ui';
import BarChart from '../BarChart';
import { StatTile } from '../shared';
import { useRealAdmin } from './AdminReal';
import { PERIODS, STATUS, exportOrdersCsv, fmtMinutes, periodLabel, useAdminStats, usePeriod } from './adminShared';

// ---------------------------------------------------------------------------
// Bloques reutilizables (también los usan las fichas de negocio y domiciliario)
// ---------------------------------------------------------------------------

export function PeriodPicker({ period, setPeriod }) {
  return (
    <div className="period-picker">
      <div className="chips no-bleed" role="group" aria-label="Período">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            className={`chip ${period.key === p.key ? 'active' : ''}`}
            aria-pressed={period.key === p.key}
            onClick={() => setPeriod({ ...period, key: p.key })}
          >
            {p.label}
          </button>
        ))}
      </div>
      {period.key === 'custom' && (
        <div className="period-dates">
          <label className="t-label-md">
            Desde
            <input type="date" className="input input-sm" value={period.from} max={period.to} onChange={(e) => setPeriod({ ...period, from: e.target.value })} />
          </label>
          <label className="t-label-md">
            Hasta
            <input type="date" className="input input-sm" value={period.to} min={period.from} onChange={(e) => setPeriod({ ...period, to: e.target.value })} />
          </label>
        </div>
      )}
    </div>
  );
}

export function StatsLoader({ state, children }) {
  if (state.error) return <p className="notice warn t-body-sm">{state.error}</p>;
  if (!state.data) {
    return (
      <div className="stats-loading">
        <Loader2 size={28} className="spin" aria-label="Cargando estadísticas" />
      </div>
    );
  }
  return <div className={`stats-body ${state.loading ? 'is-refreshing' : ''}`}>{children(state.data)}</div>;
}

/** Indicadores de dinero y volumen del período. */
export function MoneyTiles({ data, courier = false }) {
  const t = data.totales;
  const cancelRate = t.todos ? Math.round((t.cancelados / t.todos) * 100) : 0;
  if (courier) {
    return (
      <div className="stat-grid four">
        <StatTile icon={Package} label="Entregas" value={t.entregados} hint={`${t.todos} pedidos asignados`} />
        <StatTile icon={Wallet} label="Ganado en envíos" value={money(t.envios)} />
        <StatTile icon={Clock} label="Tiempo de entrega" value={fmtMinutes(data.tiempos.recoger + data.tiempos.entregar || null)} hint="De aceptar a entregar" />
        <StatTile icon={Bike} label="En curso ahora" value={data.ahora.en_curso} />
      </div>
    );
  }
  return (
    <div className="stat-grid four">
      <StatTile icon={TrendingUp} label="Ventas" value={money(t.volumen)} hint={`${t.pedidos} pedidos · ${t.compradores} compradores`} />
      <StatTile icon={Wallet} label="Comisión Choco Plaza" value={money(t.comision)} />
      <StatTile icon={Bike} label="Envíos (domiciliarios)" value={money(t.envios)} hint={`${t.entregados} entregados`} />
      <StatTile icon={Receipt} label="Ticket promedio" value={money(t.ticket_promedio)} hint={`Cancelados: ${t.cancelados} (${cancelRate} %)`} />
    </div>
  );
}

const METRICS = [
  { key: 'volumen', label: 'Ventas', valueLabel: 'Ventas', format: money },
  { key: 'pedidos', label: 'Pedidos', valueLabel: 'Pedidos', format: String },
  { key: 'comision', label: 'Comisión', valueLabel: 'Comisión', format: money },
];

/** Gráfico por día con selector de métrica. */
export function DailyChart({ data, metrics = METRICS }) {
  const [metric, setMetric] = useState(metrics[0].key);
  const m = metrics.find((x) => x.key === metric) ?? metrics[0];
  const days = data.por_dia.map((d) => ({
    ...d,
    label: new Date(`${d.dia}T12:00:00`).toLocaleDateString('es-CO', data.por_dia.length <= 7 ? { weekday: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' }),
  }));
  const empty = days.every((d) => !d[m.key]);
  return (
    <section className="card">
      {metrics.length > 1 && (
        <div className="chips no-bleed chart-metrics" role="group" aria-label="Métrica del gráfico">
          {metrics.map((x) => (
            <button key={x.key} className={`chip ${metric === x.key ? 'active' : ''}`} aria-pressed={metric === x.key} onClick={() => setMetric(x.key)}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      {empty ? (
        <>
          <h2 className="t-headline-sm">{m.label} por día</h2>
          <p className="t-body-md muted">No hay movimientos en este período.</p>
        </>
      ) : (
        <BarChart data={days} xKey="label" yKey={m.key} title={`${m.label} por día`} valueLabel={m.valueLabel} format={m.format} />
      )}
    </section>
  );
}

const STAGES = [
  { key: 'aceptar', label: 'Negocio acepta', hint: 'Pago → en preparación' },
  { key: 'preparar', label: 'Preparación', hint: 'En preparación → listo' },
  { key: 'asignar', label: 'Buscar domiciliario', hint: 'Listo → asignado' },
  { key: 'recoger', label: 'Recoger', hint: 'Asignado → en camino' },
  { key: 'entregar', label: 'Llevar al cliente', hint: 'En camino → entregado' },
];

/** Tiempo promedio de cada tramo del despacho. */
export function DispatchTimes({ data, stages = STAGES }) {
  const t = data.tiempos;
  const max = Math.max(1, ...stages.map((s) => t[s.key] ?? 0));
  return (
    <section className="card">
      <h2 className="t-headline-sm card-title">
        <Clock size={18} /> Tiempos de despacho
      </h2>
      {t.muestras === 0 ? (
        <p className="t-body-md muted">Todavía no hay pedidos entregados en este período.</p>
      ) : (
        <>
          <p className="t-body-sm muted stage-total">
            Del pago a la entrega: <strong>{fmtMinutes(t.total)}</strong> en promedio ({t.muestras} {t.muestras === 1 ? 'pedido' : 'pedidos'})
          </p>
          <ul className="stage-list">
            {stages.map((s) => (
              <li key={s.key}>
                <span className="stage-name">
                  <span className="t-label-lg">{s.label}</span>
                  <span className="t-body-sm muted">{s.hint}</span>
                </span>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: `${((t[s.key] ?? 0) / max) * 100}%` }} />
                </span>
                <strong className="tnum stage-value">{fmtMinutes(t[s.key])}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Pedidos del período por estado. */
export function StatusBreakdown({ data }) {
  const entries = Object.entries(STATUS)
    .map(([key, label]) => ({ key, label, n: data.por_estado[key] ?? 0 }))
    .filter((e) => e.n > 0);
  const total = entries.reduce((s, e) => s + e.n, 0);
  return (
    <section className="card">
      <h2 className="t-headline-sm card-title">
        <Package size={18} /> Pedidos por estado
      </h2>
      {total === 0 ? (
        <p className="t-body-md muted">Sin pedidos en este período.</p>
      ) : (
        <ul className="rank-list">
          {entries.map((e) => (
            <li key={e.key}>
              <span className={`status-chip status-${e.key}`}>{e.label}</span>
              <span className="meter" aria-hidden="true">
                <span style={{ width: `${(e.n / total) * 100}%` }} />
              </span>
              <strong className="tnum">{e.n}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Lista con barra proporcional: rankings de negocios, categorías, zonas y domiciliarios. */
export function RankList({ title, icon: Icon, rows, value, format = String, name, to, sub, empty = 'Sin datos en este período.' }) {
  const max = Math.max(1, ...rows.map(value));
  return (
    <section className="card">
      <h2 className="t-headline-sm card-title">
        {Icon && <Icon size={18} />} {title}
      </h2>
      {rows.length === 0 ? (
        <p className="t-body-md muted">{empty}</p>
      ) : (
        <ol className="rank-list numbered">
          {rows.map((r, i) => (
            <li key={i}>
              <span className="rank-name">
                {to ? (
                  <Link to={to(r)} className="t-label-lg link-plain">
                    {name(r)}
                  </Link>
                ) : (
                  <span className="t-label-lg">{name(r)}</span>
                )}
                {sub && <span className="t-body-sm muted">{sub(r)}</span>}
              </span>
              <span className="meter" aria-hidden="true">
                <span style={{ width: `${(value(r) / max) * 100}%` }} />
              </span>
              <strong className="tnum">{format(value(r))}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function ExportButton({ period, filter }) {
  const { businessName, profileName } = useRealAdmin();
  const { showToast } = useApp();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="btn btn-ghost btn-sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const r = await exportOrdersCsv(period, { businessName, profileName, filter });
        setBusy(false);
        showToast({ text: r.error ?? (r.count ? `Descargaste ${r.count} pedidos` : 'No hay pedidos en este período') });
      }}
    >
      {busy ? <Loader2 size={16} className="spin" /> : <Download size={16} />} Exportar a Excel
    </button>
  );
}

// ---------------------------------------------------------------------------
// Pantalla de estadísticas
// ---------------------------------------------------------------------------

export function RealAdminStats() {
  const [period, setPeriod] = usePeriod('30');
  const stats = useAdminStats(period);
  const { getCategory } = useCatalog();

  return (
    <div className="page">
      <PageHeader title="Estadísticas" subtitle={periodLabel(period)} back={false} action={<ExportButton period={period} />} />
      <PeriodPicker period={period} setPeriod={setPeriod} />
      <StatsLoader state={stats}>
        {(data) => (
          <>
            <MoneyTiles data={data} />
            <div className="stat-grid four">
              <StatTile icon={ShoppingBag} label="En curso ahora" value={data.ahora.en_curso} hint={`${data.ahora.por_aceptar} por aceptar`} />
              <StatTile
                icon={AlertTriangle}
                label="Listos sin domiciliario"
                value={data.ahora.sin_domiciliario}
                hint={data.ahora.sin_domiciliario ? 'Revisa la disponibilidad' : 'Todo asignado'}
              />
              <StatTile icon={Wallet} label="Liquidaciones por pagar" value={money(data.liquidaciones.pendiente_monto)} hint={`${data.liquidaciones.pendientes} pendientes`} />
              <StatTile icon={CheckCircle2} label="Pagado a negocios" value={money(data.liquidaciones.pagado_monto_periodo)} hint={`${data.liquidaciones.pagadas_periodo} en el período`} />
            </div>
            <DailyChart data={data} />
            <div className="stats-two">
              <DispatchTimes data={data} />
              <StatusBreakdown data={data} />
            </div>
            <div className="stats-two">
              <RankList
                title="Negocios que más venden"
                icon={TrendingUp}
                rows={data.negocios}
                value={(r) => r.volumen}
                format={money}
                name={(r) => r.name}
                sub={(r) => `${r.pedidos} pedidos · ${getCategory(r.category)?.name ?? r.category}`}
                to={(r) => `/admin/negocios/${r.id}`}
              />
              <RankList
                title="Domiciliarios con más entregas"
                icon={Bike}
                rows={data.domiciliarios}
                value={(r) => r.entregas}
                name={(r) => r.name}
                sub={(r) => `${money(r.envios)} en envíos · ${fmtMinutes(r.minutos)} por entrega`}
                to={(r) => `/admin/domiciliarios/${r.id}`}
                empty="Sin entregas en este período."
              />
            </div>
            <div className="stats-two">
              <RankList title="Ventas por categoría" icon={ShoppingBag} rows={data.categorias} value={(r) => r.volumen} format={money} name={(r) => r.name} sub={(r) => `${r.pedidos} pedidos · comisión ${money(r.comision)}`} />
              <RankList title="Zonas con más pedidos" icon={Users} rows={data.zonas} value={(r) => r.pedidos} name={(r) => r.zona} sub={(r) => `${money(r.volumen)} · zona del negocio`} />
            </div>
          </>
        )}
      </StatsLoader>
    </div>
  );
}
