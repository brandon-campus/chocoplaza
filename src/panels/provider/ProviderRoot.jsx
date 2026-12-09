import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Briefcase,
  CircleUserRound,
  Crown,
  Images,
  LayoutDashboard,
  Loader2,
  Menu,
  MessageCircle,
  Package,
  Settings,
  ShoppingBasket,
  Wallet,
} from 'lucide-react';
import { getBusiness, productsOf } from '../../data/mock';
import {
  DEMO_BUSINESS_ID,
  providerConversationsInitial,
  providerJobsInitial,
  providerPayouts,
  providerStats,
  providerStoriesInitial,
} from '../../data/panelMock';
import { useAuth } from '../../auth/AuthProvider';
import { READ_ONLY_TEXT, useViewingAs } from '../../auth/ViewAs';
import { uploadBusinessImage } from '../../lib/storage';
import { useApp } from '../../state/AppState';
import { useConversations } from '../../state/chat';
import PanelLayout from '../PanelLayout';
import { orderSubtotal } from '../orderMath';
import * as db from './providerData';

const ProviderContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useProvider() {
  return useContext(ProviderContext);
}

const PLAN_NAMES = { premium: 'Premium', medio: 'Medio', basico: 'Básico' };
const NOT_SALES = ['pendiente_pago', 'cancelado', 'reembolsado'];
const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();

/**
 * Raíz del panel del negocio.
 * Con sesión de negocio trabaja sobre Supabase; sin sesión (modo demo) usa la carnicería de ejemplo en memoria.
 * Las pantallas solo usan las acciones del contexto, así funcionan igual en los dos modos.
 */
export default function ProviderRoot() {
  const { profile, session } = useAuth();
  const { orders } = useApp();
  // Admin en "Ver como": el panel real de ese negocio, en solo lectura
  const viewing = useViewingAs('negocio');
  const viewingId = viewing?.id ?? null;
  const isReal = profile?.role === 'negocio' || Boolean(viewing);

  const [state, setState] = useState(() =>
    isReal
      ? { loading: true, error: null, business: null, catalog: [], stories: [], jobs: [], payouts: [], conversations: [] }
      : {
          loading: false,
          error: null,
          business: getBusiness(DEMO_BUSINESS_ID),
          catalog: productsOf(DEMO_BUSINESS_ID).map((p) => ({ ...p, active: true })),
          stories: providerStoriesInitial,
          jobs: providerJobsInitial,
          payouts: providerPayouts,
          conversations: providerConversationsInitial,
        },
  );
  const patch = (changes) => setState((s) => ({ ...s, ...changes }));
  const ownerId = profile?.id;

  const reload = useCallback(async () => {
    if (!isReal) return;
    const data = await db.loadProviderData(ownerId, viewingId);
    setState((s) => ({ ...s, loading: false, ...(data.error ? { error: data.error } : data) }));
  }, [isReal, ownerId, viewingId]);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    reload();
  }, [reload]);

  const { business, catalog, stories, jobs, payouts } = state;

  // Chat: con cuenta real vive en Supabase con tiempo real (fase 7); en la demo, en memoria.
  // Los mensajes son privados entre el negocio y sus clientes: el admin en "Ver como" no los carga.
  const chat = useConversations(ownerId, isReal && !viewing);
  const { send: chatSend, markRead: chatMarkRead } = chat;
  const conversations = isReal ? chat.conversations : state.conversations;

  // ---------- Acciones (devuelven { error } si algo falla) ----------
  // En "Ver como" cada acción devuelve el aviso de solo lectura en vez de escribir.
  const READ_ONLY = { error: READ_ONLY_TEXT };

  const uploadImage = async (file, folder) => {
    if (viewing) return READ_ONLY;
    if (!isReal) return { url: URL.createObjectURL(file) };
    return uploadBusinessImage(business.id, file, folder);
  };

  const saveBusiness = async (draft) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.updateBusiness(business.id, draft);
      if (r.error) return r;
    }
    patch({ business: { ...business, ...draft } });
    return {};
  };

  const setOpen = async (open) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.setBusinessOpen(business.id, open);
      if (r.error) return r;
    }
    patch({ business: { ...business, open } });
    return {};
  };

  const saveProduct = async (draft) => {
    if (viewing) return READ_ONLY;
    const original = catalog.find((p) => p.id === draft.id) ?? null;
    if (isReal) {
      const r = await db.saveProduct(business.id, draft, original);
      if (r.error) return r;
      await reload();
      return {};
    }
    const clean = {
      ...draft,
      variants: draft.variants.map((v) => ({ ...v, price: Number(v.price), oldPrice: v.oldPrice ? Number(v.oldPrice) : undefined })),
    };
    patch({ catalog: original ? catalog.map((p) => (p.id === clean.id ? clean : p)) : [...catalog, clean] });
    return {};
  };

  const setProductActive = async (id, active) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.setProductActive(id, active);
      if (r.error) return r;
    }
    patch({ catalog: catalog.map((p) => (p.id === id ? { ...p, active } : p)) });
    return {};
  };

  const publishStory = async ({ file, caption }) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const up = await uploadBusinessImage(business.id, file, 'historias');
      if (up.error) return up;
      const r = await db.createStory(business.id, up.url, caption);
      if (r.error) return r;
      await reload();
      return {};
    }
    patch({ stories: [{ id: `ps-${Date.now()}`, caption: caption || 'Nueva historia', time: 'Ahora', views: 0, expiresIn: '24 h' }, ...stories] });
    return {};
  };

  const removeStory = async (id) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.deleteStory(id);
      if (r.error) return r;
    }
    patch({ stories: stories.filter((s) => s.id !== id) });
    return {};
  };

  const addJob = async (form) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.createJob(business.id, form);
      if (r.error) return r;
      await reload();
      return {};
    }
    patch({ jobs: [{ id: `j-${Date.now()}`, ...form, status: 'activa', interested: 0 }, ...jobs] });
    return {};
  };

  const closeJob = async (id) => {
    if (viewing) return READ_ONLY;
    if (isReal) {
      const r = await db.closeJob(id);
      if (r.error) return r;
    }
    patch({ jobs: jobs.map((j) => (j.id === id ? { ...j, status: 'cerrada' } : j)) });
    return {};
  };

  /** Responde a un cliente. Devuelve {} o { error }. */
  const sendMessage = async (conversationId, text) => {
    if (viewing) return READ_ONLY;
    if (isReal) return chatSend(conversationId, text);
    patch({
      conversations: conversations.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, { from: 'me', text, time: new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) }] }
          : c,
      ),
    });
    return {};
  };
  const markRead = (conversationId) => {
    if (isReal) return chatMarkRead(conversationId);
    patch({ conversations: conversations.map((c) => (c.id === conversationId && c.unread ? { ...c, unread: 0 } : c)) });
  };

  if (state.loading || state.error) {
    return (
      <div className="auth-screen">
        {state.error ? <p className="t-body-lg">{state.error}</p> : <Loader2 size={32} className="spin" aria-label="Cargando" />}
      </div>
    );
  }

  // Pedidos del negocio: con cuenta real llegan de Supabase (RLS solo devuelve los de este negocio).
  const myOrders = orders.filter((o) => o.businessId === (isReal ? business.slug : DEMO_BUSINESS_ID));
  const newOrders = myOrders.filter((o) => o.status === 'pagado').length;
  const unread = conversations.reduce((s, c) => s + c.unread, 0);

  // Pedidos de hoy que cuentan como venta: pagados y no cancelados ni reembolsados.
  const todayOrders = isReal ? myOrders.filter((o) => isToday(o.createdAtIso) && !NOT_SALES.includes(o.status)) : [];
  const stats = isReal
    ? {
        salesToday: todayOrders.reduce((s, o) => s + orderSubtotal(o), 0),
        ordersToday: todayOrders.length,
        storyViews: stories.reduce((s, x) => s + x.views, 0),
        profileVisits: null,
      }
    : providerStats;

  const nav = [
    { to: '/proveedor', label: 'Resumen', icon: LayoutDashboard, end: true },
    { to: '/proveedor/pedidos', label: 'Pedidos', icon: Package, count: newOrders },
    { to: '/proveedor/catalogo', label: 'Mi catálogo', short: 'Catálogo', icon: ShoppingBasket },
    { to: '/proveedor/negocio', label: 'Mi negocio', icon: CircleUserRound },
    { to: '/proveedor/historias', label: 'Historias', icon: Images },
    { to: '/proveedor/chat', label: 'Mensajes', icon: MessageCircle, count: unread },
    { to: '/proveedor/empleos', label: 'Ofertas laborales', icon: Briefcase },
    { to: '/proveedor/pagos', label: 'Pagos', icon: Wallet },
    { to: '/proveedor/plan', label: 'Mi plan', icon: Crown },
    { to: '/proveedor/configuracion', label: 'Configuración', icon: Settings },
  ];
  const mobileNav = [nav[0], nav[1], nav[2], nav[5], { to: '/proveedor/mas', label: 'Más', icon: Menu }];

  const value = {
    isReal,
    viewing,
    accountEmail: viewing ? '' : isReal ? session?.user.email ?? '' : 'carniceria.elbuencorte@correo.com',
    business,
    catalog,
    stories,
    jobs,
    payouts,
    conversations,
    chatLoaded: isReal && !viewing ? chat.loaded : true,
    myOrders,
    stats,
    nav,
    uploadImage,
    saveBusiness,
    setOpen,
    saveProduct,
    setProductActive,
    publishStory,
    removeStory,
    addJob,
    closeJob,
    sendMessage,
    markRead: viewing ? () => {} : markRead,
  };

  return (
    <ProviderContext.Provider value={value}>
      <PanelLayout
        variant="provider"
        label="Panel del negocio"
        nav={nav}
        mobileNav={mobileNav}
        user={{ name: business.name, role: `Plan ${PLAN_NAMES[business.plan]}`, avatar: business.cover }}
      />
    </ProviderContext.Provider>
  );
}
