import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DELIVERY_FEE,
  DEMO_COURIER_ID,
  ORDER_STEPS,
  currentUser,
  initialConversations,
  initialOrders,
} from '../data/mock';
import { useAuth } from '../auth/AuthProvider';
import { READ_ONLY_TEXT, useViewAs } from '../auth/ViewAs';
import { useCatalog } from './Catalog';
import { supabase, DEMO_MODE } from '../lib/supabase';
import { useConversations } from './chat';

const AppContext = createContext(null);

const ORDER_SELECT =
  'id, code, status, buyer_id, business_id, courier_id, customer_name, customer_phone, address, subtotal, delivery_fee, commission, total, payment_method, created_at, businesses(slug), order_items(product_id, variant_id, product_name, variant_label, unit_price, qty)';

function orderDateLabel(iso) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return `Hoy, ${time}`;
  return `${d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}, ${time}`;
}

/** Fila de Supabase → forma que usan las pantallas (la misma que los pedidos de la demo). */
function toOrder(row) {
  return {
    id: row.code,
    dbId: row.id,
    businessId: row.businesses?.slug,
    customer: { id: row.buyer_id, name: row.customer_name, phone: row.customer_phone },
    createdAt: orderDateLabel(row.created_at),
    createdAtIso: row.created_at,
    status: row.status,
    items: (row.order_items ?? []).map((i) => ({
      productId: i.product_id,
      variantId: i.variant_id,
      productName: i.product_name,
      variantLabel: i.variant_label,
      qty: i.qty,
      price: i.unit_price,
    })),
    deliveryFee: row.delivery_fee,
    address: row.address ?? {},
    method: row.payment_method,
    courierId: row.courier_id ?? undefined,
  };
}

/** Los mensajes de las funciones del servidor ya vienen en español; los demás se reemplazan. */
function friendlyError(error, fallback) {
  const msg = error?.message ?? '';
  return /[áéíóúñ¿]|negocio|carrito|pedido|dirección|sesión|permitido|cuenta/i.test(msg) ? msg : fallback;
}

const isActivePro = (subs) =>
  (subs ?? []).some(
    (s) => ['prueba', 'activa'].includes(s.status) && (!s.current_period_end || new Date(s.current_period_end) > new Date()),
  );
const CART_KEY = 'chocoplaza.cart';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function nowLabel() {
  return new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
}

let orderSeq = 1043;

/**
 * Se vuelve a montar al cambiar de usuario (key), así un usuario nunca ve el estado de otro.
 * Sin sesión se usan los datos de demostración de Isabel; con sesión, los de la cuenta real.
 */
export function AppStateByUser({ children }) {
  const { profile } = useAuth();
  return <AppStateProvider key={profile?.id ?? 'demo'}>{children}</AppStateProvider>;
}

function AppStateProvider({ children }) {
  const { profile, session } = useAuth();
  const { getProduct, getBusiness } = useCatalog();
  const { viewAs } = useViewAs();
  const isRealUser = Boolean(profile);
  const isRealBuyer = profile?.role === 'comprador';
  // Datos de ejemplo (Isabel, pedidos y chats) solo en modo demo y sin sesión
  const useDemoData = DEMO_MODE && !isRealUser;
  const [cart, setCart] = useState(loadCart);
  // Con cuenta real los pedidos llegan de Supabase (fases 5 y 6); los de ejemplo son solo para la demo.
  const [orders, setOrders] = useState(useDemoData ? initialOrders : []);
  // Chat: con cuenta de comprador vive en Supabase (fase 7); en la demo, en memoria.
  const [demoConversations, setConversations] = useState(useDemoData ? initialConversations : []);
  const [demoPro, setDemoPro] = useState(false);
  const [demoAddresses, setDemoAddresses] = useState(currentUser.addresses);
  const [account, setAccount] = useState({ points: 0, addresses: [], pro: false, loaded: false });
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const profileId = profile?.id;

  /** Puntos, direcciones y suscripción PRO de la cuenta real (RLS solo devuelve los propios). */
  const loadAccount = useCallback(async () => {
    if (!profileId) return;
    const [ledger, addrs, subs] = await Promise.all([
      supabase.from('loyalty_ledger').select('points'),
      supabase.from('addresses').select('id, label, line, reference, is_default').order('created_at'),
      supabase.from('subscriptions').select('status, current_period_end').eq('kind', 'pro'),
    ]);
    setAccount({
      points: (ledger.data ?? []).reduce((s, r) => s + r.points, 0),
      addresses: addrs.data ?? [],
      pro: isActivePro(subs.data),
      loaded: true,
    });
  }, [profileId]);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    loadAccount();
  }, [loadAccount]);

  /**
   * Pedidos que la cuenta puede ver según RLS: el comprador los suyos, el negocio los de su local,
   * el domiciliario los ofrecidos y los suyos, el admin todos.
   */
  const loadOrders = useCallback(async () => {
    if (!profileId) return;
    let query = supabase.from('orders').select(ORDER_SELECT).order('created_at', { ascending: false }).limit(100);
    // Admin en "Ver como": solo los pedidos que vería ese negocio o ese domiciliario
    if (viewAs?.kind === 'negocio') query = query.eq('business_id', viewAs.id);
    if (viewAs?.kind === 'domiciliario') query = query.or(`courier_id.eq.${viewAs.id},and(status.eq.listo,courier_id.is.null)`);
    const { data, error } = await query;
    if (!error && data) setOrders(data.map(toOrder));
  }, [profileId, viewAs]);

  // Carga inicial y tiempo real: cualquier cambio en un pedido visible vuelve a cargar la lista
  useEffect(() => {
    if (!profileId) return undefined;
    // eslint-disable-next-line react/set-state-in-effect
    loadOrders();
    const channel = supabase
      .channel(`pedidos-${profileId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => loadOrders())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [profileId, loadOrders]);

  const user = useMemo(
    () =>
      isRealUser
    ? {
        id: profile.id,
        firstName: (profile.full_name || '').trim().split(/\s+/)[0] || '',
        fullName: profile.full_name || session?.user.email || '',
        phone: profile.phone ?? '',
        email: session?.user.email ?? '',
        avatar: profile.avatar_url,
        points: account.points,
        addresses: account.addresses,
        loaded: account.loaded,
      }
    : useDemoData
      ? { ...currentUser, addresses: demoAddresses, loaded: true }
      : { id: null, firstName: '', fullName: '', phone: '', email: '', avatar: null, points: 0, addresses: [], loaded: true },
    [isRealUser, useDemoData, profile, session, account, demoAddresses],
  );

  const pro = isRealUser ? account.pro : demoPro;

  /** Guarda una dirección: en Supabase con cuenta real, en memoria en la demo. Devuelve el id o un error. */
  const addAddress = useCallback(
    async ({ label, line, reference }) => {
      if (!profileId) {
        const id = `dir-${Date.now()}`;
        setDemoAddresses((prev) => [...prev, { id, label, line, reference }]);
        return { id };
      }
      const { data, error } = await supabase
        .from('addresses')
        .insert({ user_id: profileId, label, line, reference })
        .select('id')
        .single();
      if (error) return { error: 'No pudimos guardar la dirección. Intenta de nuevo.' };
      await loadAccount();
      return { id: data.id };
    },
    [profileId, loadAccount],
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Sin almacenamiento disponible: el carrito vive solo en memoria.
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const addToCart = useCallback((productId, variantId, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.variantId === variantId);
      if (existing) {
        return prev.map((i) => (i === existing ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { productId, variantId, qty }];
    });
  }, []);

  const setQty = useCallback((productId, variantId, qty) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
        : prev.map((i) => (i.productId === productId && i.variantId === variantId ? { ...i, qty } : i)),
    );
  }, []);

  /** Carrito agrupado por negocio: cada grupo será un pedido independiente. */
  const cartGroups = useMemo(() => {
    const groups = new Map();
    for (const item of cart) {
      const product = getProduct(item.productId);
      if (!product) continue;
      // Un producto que ya no está en el catálogo o una opción eliminada salen del carrito
      const variant = product.variants?.find((v) => v.id === item.variantId);
      if (!variant) continue;
      const line = { ...item, product, variant, total: variant.price * item.qty };
      if (!groups.has(product.businessId)) groups.set(product.businessId, []);
      groups.get(product.businessId).push(line);
    }
    return [...groups.entries()].map(([businessId, lines]) => {
      const subtotal = lines.reduce((s, l) => s + l.total, 0);
      return { businessId, lines, subtotal, deliveryFee: DELIVERY_FEE, total: subtotal + DELIVERY_FEE };
    });
  }, [cart, getProduct]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartGroups.reduce((s, g) => s + g.total, 0);

  /**
   * Crea los pedidos (uno por negocio). Devuelve { ids } con los códigos, o { error }.
   * Con cuenta real los crea el servidor (place_orders) con los precios de la base; en la demo, en memoria.
   */
  const placeOrder = useCallback(
    async ({ addressId, method }) => {
      if (isRealUser) {
        const items = cartGroups.flatMap((g) => g.lines.map((l) => ({ variant_id: l.variantId, qty: l.qty })));
        const { data, error } = await supabase.rpc('place_orders', { p_items: items, p_address_id: addressId, p_payment_method: method });
        if (error) return { error: friendlyError(error, 'No pudimos crear tu pedido. Intenta de nuevo.') };
        setCart([]);
        await loadOrders();
        return { ids: (data ?? []).map((r) => r.o_code) };
      }
      const { id, fullName, phone, addresses } = user;
      const { label, line, reference } = addresses.find((a) => a.id === addressId);
      const created = cartGroups.map((g) => ({
        id: `CP-${orderSeq++}`,
        businessId: g.businessId,
        customer: { id, name: fullName, phone },
        createdAt: `Hoy, ${nowLabel()}`,
        status: 'pagado',
        items: g.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, price: l.variant.price })),
        deliveryFee: g.deliveryFee,
        address: { label, line, reference },
        method,
      }));
      setOrders((prev) => [...created, ...prev]);
      setCart([]);
      return { ids: created.map((o) => o.id) };
    },
    [cartGroups, user, isRealUser, loadOrders],
  );

  /** Solo demo: cambia campos de un pedido en memoria (lo usa el panel de admin de ejemplo). */
  const updateOrder = useCallback((orderId, changes) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...changes } : o)));
  }, []);

  /**
   * Cambia el estado de un pedido. Con cuenta real lo valida el servidor (set_order_status):
   * el negocio acepta, marca listo o cancela; el domiciliario acepta, recoge y entrega.
   * Devuelve {} o { error }.
   */
  const changeOrderStatus = useCallback(
    async (order, status, demoCourierId = DEMO_COURIER_ID) => {
      if (viewAs) return { error: READ_ONLY_TEXT };
      if (isRealUser) {
        const { error } = await supabase.rpc('set_order_status', { p_order_id: order.dbId, p_status: status });
        if (error) return { error: friendlyError(error, 'No pudimos actualizar el pedido.') };
        await loadOrders();
        return {};
      }
      updateOrder(order.id, { status, ...(status === 'asignado' ? { courierId: demoCourierId } : {}) });
      return {};
    },
    [isRealUser, loadOrders, updateOrder, viewAs],
  );

  /** Solo para la demo del comprador: avanza el pedido al siguiente estado. */
  const advanceOrder = useCallback((orderId) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = ORDER_STEPS.findIndex((s) => s.key === o.status);
        const next = ORDER_STEPS[Math.min(idx + 1, ORDER_STEPS.length - 1)].key;
        return { ...o, status: next, courierId: o.courierId ?? (next === 'asignado' ? DEMO_COURIER_ID : undefined) };
      }),
    );
  }, []);

  const [courierAvailable, setCourierAvailable] = useState(true);

  const chat = useConversations(profileId, isRealBuyer);
  const { send: chatSend, markRead: chatMarkRead, open: chatOpen } = chat;
  const conversations = isRealBuyer ? chat.conversations : demoConversations;

  /** Envía un mensaje. Devuelve {} o { error }. */
  const sendMessage = useCallback(
    async (conversationId, text) => {
      if (isRealBuyer) return chatSend(conversationId, text);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId ? { ...c, messages: [...c.messages, { from: 'me', text, time: nowLabel() }] } : c,
        ),
      );
      return {};
    },
    [isRealBuyer, chatSend],
  );

  const markRead = useCallback(
    (conversationId) => {
      if (isRealBuyer) return chatMarkRead(conversationId);
      setConversations((prev) => prev.map((c) => (c.id === conversationId && c.unread ? { ...c, unread: 0 } : c)));
    },
    [isRealBuyer, chatMarkRead],
  );

  /**
   * Devuelve la conversación con el negocio (por su slug), creándola si no existe.
   * Devuelve { id }, { needsLogin: true } o { error }.
   */
  const openConversation = useCallback(
    async (businessId) => {
      if (useDemoData) {
        const existing = demoConversations.find((c) => c.businessId === businessId);
        if (existing) return { id: existing.id };
        const id = `c-${businessId}`;
        setConversations((prev) => [{ id, businessId, unread: 0, messages: [] }, ...prev]);
        return { id };
      }
      if (!isRealUser) return { needsLogin: true };
      if (!isRealBuyer) return { error: 'Para escribirle a un negocio, ingresa con una cuenta de comprador.' };
      const business = getBusiness(businessId);
      if (!business?.dbId) return { error: 'Este negocio no está disponible en este momento.' };
      return chatOpen(business.dbId);
    },
    [useDemoData, demoConversations, isRealUser, isRealBuyer, getBusiness, chatOpen],
  );

  const unreadCount = conversations.reduce((s, c) => s + c.unread, 0);

  const value = {
    user,
    isRealUser,
    pro,
    /** Solo en la demo: con cuenta real, PRO se activa con la suscripción (fase 9). */
    setPro: isRealUser ? () => {} : setDemoPro,
    addAddress,
    cart,
    cartGroups,
    cartCount,
    cartTotal,
    addToCart,
    setQty,
    placeOrder,
    orders,
    myOrders: orders.filter((o) => o.customer.id === user.id),
    updateOrder,
    changeOrderStatus,
    reloadOrders: loadOrders,
    advanceOrder,
    courierAvailable,
    setCourierAvailable,
    conversations,
    chatLoaded: isRealBuyer ? chat.loaded : true,
    sendMessage,
    markRead,
    openConversation,
    unreadCount,
    assistantOpen,
    setAssistantOpen,
    toast,
    showToast: setToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppStateProvider');
  return ctx;
}
