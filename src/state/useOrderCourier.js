import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getCourier } from '../data/mock';

/**
 * Datos del domiciliario asignado a un pedido.
 * Pedido real: se piden a la función order_courier, que solo responde a quien participa en el pedido.
 * Pedido de la demo: salen de los datos de ejemplo.
 */
export function useOrderCourier(order) {
  const dbId = order?.dbId;
  const courierId = order?.courierId;
  const [info, setInfo] = useState(null);

  useEffect(() => {
    if (!dbId || !courierId) return;
    supabase.rpc('order_courier', { p_order_id: dbId }).then(({ data }) => {
      const c = data?.[0];
      setInfo(c ? { name: c.full_name, phone: c.phone, vehicle: [c.vehicle, c.plate].filter(Boolean).join(' · ') } : null);
    });
  }, [dbId, courierId]);

  if (!courierId) return null;
  if (!dbId) return getCourier(courierId) ?? null;
  return info;
}
