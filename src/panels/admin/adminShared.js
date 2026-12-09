// Constantes y utilidades del panel de administración (datos reales).
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const STATUS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago aprobado',
  en_preparacion: 'En preparación',
  listo: 'Listo para recoger',
  asignado: 'Domiciliario asignado',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};
export const VERIFICATION = { pendiente: 'Por verificar', verificado: 'Verificado', rechazado: 'Rechazado', suspendido: 'Suspendido' };
export const PLAN_NAMES = { basico: 'Básico', medio: 'Medio', premium: 'Premium' };

export const fmtDate = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** Minutos legibles: "45 min", "1 h 20 min", "—" si no hay datos. */
export function fmtMinutes(min) {
  if (min === null || min === undefined) return '—';
  if (min < 1) return '< 1 min';
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

// ---------------------------------------------------------------------------
// Período
// ---------------------------------------------------------------------------
export const PERIODS = [
  { key: 'hoy', label: 'Hoy', days: 1 },
  { key: '7', label: '7 días', days: 7 },
  { key: '30', label: '30 días', days: 30 },
  { key: '90', label: '90 días', days: 90 },
  { key: 'custom', label: 'Fechas' },
];

const toInputDate = (d) => {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

/** Período elegido → { desde, hasta } (hasta excluido), en la hora del navegador. */
export function periodRange(period) {
  if (period.key === 'custom') {
    const desde = new Date(`${period.from}T00:00:00`);
    const hasta = new Date(`${period.to}T00:00:00`);
    hasta.setDate(hasta.getDate() + 1);
    return { desde, hasta };
  }
  const days = PERIODS.find((p) => p.key === period.key)?.days ?? 7;
  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  desde.setDate(desde.getDate() - (days - 1));
  const hasta = new Date();
  hasta.setHours(0, 0, 0, 0);
  hasta.setDate(hasta.getDate() + 1);
  return { desde, hasta };
}

export function usePeriod(initial = '30') {
  const [period, setPeriod] = useState(() => {
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 29);
    return { key: initial, from: toInputDate(monthAgo), to: toInputDate(today) };
  });
  return [period, setPeriod];
}

export function periodLabel(period) {
  if (period.key === 'custom') return `Del ${fmtDate(`${period.from}T12:00:00`)} al ${fmtDate(`${period.to}T12:00:00`)}`;
  if (period.key === 'hoy') return 'Hoy';
  return `Últimos ${period.key} días`;
}

// ---------------------------------------------------------------------------
// Estadísticas (función admin_stats en Supabase)
// ---------------------------------------------------------------------------
export function useAdminStats(period, { businessId = null, courierId = null } = {}) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const { key, from, to } = period;

  useEffect(() => {
    let cancelled = false;
    const { desde, hasta } = periodRange({ key, from, to });
    if (!(hasta > desde)) {
      // eslint-disable-next-line react/set-state-in-effect
      setState({ loading: false, data: null, error: 'La fecha final tiene que ser posterior a la inicial.' });
      return undefined;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    supabase
      .rpc('admin_stats', {
        p_desde: desde.toISOString(),
        p_hasta: hasta.toISOString(),
        p_business_id: businessId,
        p_courier_id: courierId,
      })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setState({ loading: false, data: null, error: error.message.includes('año') ? error.message : 'No pudimos cargar las estadísticas.' });
        else setState({ loading: false, data, error: null });
      });
    return () => {
      cancelled = true;
    };
  }, [key, from, to, businessId, courierId]);

  return state;
}

// ---------------------------------------------------------------------------
// Exportar pedidos a CSV (se abre en Excel)
// ---------------------------------------------------------------------------
const csvCell = (v) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Descarga los pedidos del período (hasta 10.000) con negocio, domiciliario y montos.
 * Separador ";" y BOM UTF-8 para que Excel en español abra bien columnas y tildes.
 */
export async function exportOrdersCsv(period, { businessName, profileName, filter = {} }) {
  const { desde, hasta } = periodRange(period);
  const rows = [];
  const PAGE = 1000;
  for (let from = 0; from < 10000; from += PAGE) {
    let q = supabase
      .from('orders')
      .select('code, created_at, delivered_at, status, business_id, courier_id, customer_name, subtotal, delivery_fee, commission, total, payment_method')
      .gte('created_at', desde.toISOString())
      .lt('created_at', hasta.toISOString())
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1);
    if (filter.businessId) q = q.eq('business_id', filter.businessId);
    if (filter.courierId) q = q.eq('courier_id', filter.courierId);
    const { data, error } = await q;
    if (error) return { error: 'No pudimos exportar los pedidos.' };
    rows.push(...data);
    if (data.length < PAGE) break;
  }

  const header = ['Pedido', 'Fecha', 'Entregado', 'Estado', 'Negocio', 'Cliente', 'Domiciliario', 'Subtotal', 'Envío', 'Comisión', 'Total', 'Medio de pago'];
  const lines = rows.map((o) =>
    [
      o.code,
      new Date(o.created_at).toLocaleString('es-CO'),
      o.delivered_at ? new Date(o.delivered_at).toLocaleString('es-CO') : '',
      STATUS[o.status] ?? o.status,
      businessName(o.business_id),
      o.customer_name,
      o.courier_id ? profileName(o.courier_id) : '',
      o.subtotal,
      o.delivery_fee,
      o.commission,
      o.total,
      o.payment_method ?? '',
    ]
      .map(csvCell)
      .join(';'),
  );
  const csv = `﻿${[header.join(';'), ...lines].join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `choco-plaza-pedidos-${toInputDate(desde)}-a-${toInputDate(new Date(hasta.getTime() - 1))}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  return { count: rows.length };
}
