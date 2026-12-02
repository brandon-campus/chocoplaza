import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bot, ChevronRight, LogIn, Package, Send, X } from 'lucide-react';
import { DEMO_MODE } from '../lib/supabase';
import { STATUS_LABELS } from '../data/mock';
import { useCatalog } from '../state/Catalog';
import { money, normalize } from '../lib/format';
import { useApp } from '../state/AppState';
import { useAuth } from '../auth/AuthProvider';
import { Img, OpenStatus, VerifiedBadge } from './ui';

// Con sesión, cada mensaje se envía por POST al webhook de n8n y se muestra la respuesta que
// devuelve ese mismo webhook. Las preguntas por pedidos se responden aquí con los pedidos propios.
// Sin sesión queda la búsqueda local en el catálogo.
const WEBHOOK_URL = import.meta.env.VITE_ASSISTANT_WEBHOOK_URL || 'https://adhereapp.app.n8n.cloud/webhook/choco-plaza-asistente';
const TIMEOUT_MS = 60000;
const FAIL = 'Choco no pudo responder ahora. Intenta de nuevo en un momento.';

/** POST al webhook: { message, user_id, conversation_id } → { reply, conversation_id, products, businesses }. */
async function postToWebhook(body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) return { error: FAIL };
    const data = await res.json().catch(() => null);
    return data && typeof data.reply === 'string' ? { data } : { error: FAIL };
  } catch (e) {
    return { error: e.name === 'AbortError' ? 'Choco tardó demasiado en responder. Intenta de nuevo.' : FAIL };
  } finally {
    clearTimeout(timer);
  }
}

const SYNONYMS = {
  carne: ['carniceria', 'pulpa', 'churrasco', 'asado', 'cerdo', 'pollo'],
  almuerzo: ['restaurante', 'comida', 'almorzar', 'hambre', 'pescado', 'encocado', 'plato'],
  pan: ['panaderia', 'torta', 'pandebono', 'desayuno'],
  fruta: ['fruver', 'frutas', 'verdura', 'verduras', 'mercado', 'platano'],
  herramienta: ['ferreteria', 'herramientas', 'bombillo', 'tornillo', 'martillo', 'arreglo'],
  ropa: ['moda', 'camisa', 'vestido', 'talla'],
  artesania: ['artesanias', 'canasto', 'regalo', 'tejido'],
  hotel: ['hoteleria', 'hostal', 'hospedaje', 'habitacion', 'dormir', 'quedarme', 'noche', 'reserva'],
  electricista: ['electrico', 'electrica', 'luz', 'corto', 'toma', 'tomacorriente', 'cableado'],
  plomero: ['plomeria', 'fuga', 'tubo', 'gotea', 'destape', 'sanitario'],
  belleza: ['salon', 'trenzas', 'peinado', 'cepillado', 'cabello', 'pelo', 'unas', 'manicure'],
  barberia: ['barbero', 'barba', 'motilar'],
  contador: ['contadora', 'renta', 'impuestos', 'dian', 'contabilidad'],
};

const ORDER_WORDS = ['pedido', 'orden', 'llega', 'domiciliario'];
const STOP = new Set(['de', 'la', 'el', 'un', 'una', 'para', 'por', 'en', 'y', 'que', 'me', 'mi', 'hoy', 'donde', 'quiero', 'necesito', 'busco', 'hay', 'consigo', 'compro', 'algo', 'los', 'las', 'con']);

function expand(tokens) {
  const out = new Set(tokens);
  for (const t of tokens) {
    for (const [key, list] of Object.entries(SYNONYMS)) {
      if (t === key || list.includes(t) || (t.length > 4 && key.startsWith(t.slice(0, -1)))) {
        out.add(key);
        list.forEach((w) => out.add(w));
      }
    }
  }
  return [...out];
}

function search(query, { businesses, products, sortByPlan }) {
  const tokens = normalize(query)
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
  const terms = expand(tokens);
  if (!terms.length) return { businesses: [], products: [] };
  const matches = (text) => {
    const words = normalize(text).split(/[^a-z0-9ñ]+/);
    return terms.some((t) => words.some((w) => w === t || (t.length >= 4 && w.startsWith(t))));
  };
  const foundBusinesses = sortByPlan(
    businesses.filter((b) => matches(`${b.name} ${b.sub} ${b.description}`) || products.some((p) => p.businessId === b.id && matches(p.name))),
  ).slice(0, 3);
  const foundProducts = products.filter((p) => matches(`${p.name} ${p.description}`)).slice(0, 3);
  return { businesses: foundBusinesses, products: foundProducts };
}

function asksForOrders(text) {
  const words = normalize(text).split(/[^a-z0-9ñ]+/);
  return words.some((w) => ORDER_WORDS.some((o) => w.startsWith(o)));
}

function ordersReply(orders) {
  const active = orders.filter((o) => !['entregado', 'cancelado', 'reembolsado'].includes(o.status));
  if (!active.length) return { text: 'No tienes pedidos en curso. Cuando hagas uno, te cuento aquí cómo va.' };
  return { text: active.length === 1 ? 'Este es tu pedido en curso:' : 'Estos son tus pedidos en curso:', orders: active };
}

function respond(text, orders, catalog) {
  if (asksForOrders(text)) return ordersReply(orders);
  const result = search(text, catalog);
  if (!result.businesses.length && !result.products.length) {
    return {
      text: 'No encontré nada parecido en los negocios de Choco Plaza. Prueba con otras palabras o explora las categorías del inicio.',
    };
  }
  const open = result.businesses.filter((b) => b.open).length;
  return {
    text:
      result.businesses.length
        ? `Encontré ${result.businesses.length === 1 ? 'este negocio' : 'estos negocios'}${open ? ` (${open} abierto${open > 1 ? 's' : ''} ahora)` : ''}:`
        : 'Encontré estos productos:',
    businesses: result.businesses,
    products: result.businesses.length ? result.products.slice(0, 2) : result.products,
  };
}

const SUGGESTIONS = ['¿Dónde compro carne hoy?', 'Necesito un electricista', '¿Cómo va mi pedido?', 'Hotel para el fin de semana'];

export default function ChocoAssistant() {
  const { assistantOpen, setAssistantOpen, user, myOrders: orders } = useApp();
  const { profile } = useAuth();
  const withAI = Boolean(profile);
  // Sin sesión no se conversa: el asistente con IA necesita la cuenta. Solo el modo demo usa la búsqueda local.
  const canChat = withAI || DEMO_MODE;
  const { pathname, search } = useLocation();
  const catalog = useCatalog();
  const { getBusiness } = catalog;
  const conversationRef = useRef('');
  const [messages, setMessages] = useState([
    { from: 'choco', text: `Hola${user.firstName ? `, ${user.firstName}` : ''}. Soy Choco. Te ayudo a encontrar negocios, productos y servicios de Quibdó, o a ver cómo va tu pedido.` },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (!assistantOpen) return undefined;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setAssistantOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [assistantOpen, setAssistantOpen]);

  const ask = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    setMessages((m) => [...m, { from: 'user', text: clean }]);
    setInput('');
    setTyping(true);
    if (!withAI || asksForOrders(clean)) {
      setTimeout(() => {
        setMessages((m) => [...m, { from: 'choco', ...respond(clean, orders, catalog) }]);
        setTyping(false);
      }, 700);
      return;
    }
    askAI(clean);
  };

  const askAI = async (text) => {
    const { data, error } = await postToWebhook({ message: text, user_id: profile.id, conversation_id: conversationRef.current });
    if (error) {
      setMessages((m) => [...m, { from: 'choco', text: error }]);
      setTyping(false);
      return;
    }
    if (data.conversation_id) conversationRef.current = data.conversation_id;
    // La IA devuelve uuids; se pintan solo los que están en el catálogo público cargado.
    const businesses = (data.businesses ?? []).map((id) => catalog.businesses.find((b) => b.dbId === id)).filter(Boolean);
    const products = (data.products ?? []).map((id) => catalog.products.find((p) => p.id === id)).filter(Boolean);
    setMessages((m) => [...m, { from: 'choco', text: data.reply, businesses: businesses.slice(0, 3), products: products.slice(0, 3) }]);
    setTyping(false);
  };

  const go = (path) => {
    setAssistantOpen(false);
    navigate(path);
  };

  if (!assistantOpen) return null;

  return (
    <div className="assistant-backdrop" onClick={() => setAssistantOpen(false)}>
      <section className="assistant" role="dialog" aria-modal="true" aria-label="Asistente Choco" onClick={(e) => e.stopPropagation()}>
        <header className="assistant-header">
          <div className="assistant-avatar">
            <Bot size={22} />
          </div>
          <div className="assistant-title">
            <h2 className="t-label-lg">Choco</h2>
            <p className="t-body-sm">Tu asistente en Choco Plaza</p>
          </div>
          <button className="icon-btn on-dark" onClick={() => setAssistantOpen(false)} aria-label="Cerrar asistente">
            <X size={22} />
          </button>
        </header>

        {!canChat ? (
          <>
            <div className="assistant-messages">
              <div className="bubble-row">
                <div className="bubble bubble-them">
                  <p className="t-body-md">
                    Hola, soy Choco. Te ayudo a encontrar negocios, productos y servicios de Quibdó. Para hablar conmigo,
                    ingresa a tu cuenta o crea una gratis.
                  </p>
                </div>
              </div>
            </div>
            <div className="assistant-login">
              <Link
                className="btn btn-primary btn-block"
                to={`/ingresar?next=${encodeURIComponent(pathname + search)}`}
                onClick={() => setAssistantOpen(false)}
              >
                <LogIn size={18} /> Ingresar
              </Link>
              <Link className="btn btn-secondary btn-block" to="/registro" onClick={() => setAssistantOpen(false)}>
                Crear cuenta gratis
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="assistant-messages" ref={listRef} aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={`bubble-row ${m.from === 'user' ? 'mine' : ''}`}>
                  <div className={`bubble ${m.from === 'user' ? 'bubble-me' : 'bubble-them'}`}>
                    <p className="t-body-md">{m.text}</p>
                  </div>
                  {m.businesses?.map((b) => (
                    <button key={b.id} className="assistant-card" onClick={() => go(`/negocio/${b.id}`)}>
                      <Img src={b.cover} alt="" />
                      <div>
                        <strong className="t-label-lg">
                          {b.name} {b.verified && <VerifiedBadge compact />}
                        </strong>
                        <span className="t-body-sm muted">
                          {b.sub} · {b.zone}
                        </span>
                        <OpenStatus open={b.open} />
                      </div>
                      <ChevronRight size={18} className="muted" />
                    </button>
                  ))}
                  {m.products?.map((p) => (
                    <button key={p.id} className="assistant-card" onClick={() => go(`/producto/${p.id}`)}>
                      <Img src={p.image} alt="" />
                      <div>
                        <strong className="t-label-lg">{p.name}</strong>
                        <span className="t-body-sm muted">{getBusiness(p.businessId).name}</span>
                        <span className="t-label-md price">{money(p.variants ? p.variants[0].price : p.price)}</span>
                      </div>
                      <ChevronRight size={18} className="muted" />
                    </button>
                  ))}
                  {m.orders?.map((o) => (
                    <button key={o.id} className="assistant-card" onClick={() => go(`/pedidos/${o.id}`)}>
                      <div className="assistant-card-icon">
                        <Package size={20} />
                      </div>
                      <div>
                        <strong className="t-label-lg">
                          {o.id} · {getBusiness(o.businessId).name}
                        </strong>
                        <span className="t-body-sm muted">{STATUS_LABELS[o.status]}</span>
                      </div>
                      <ChevronRight size={18} className="muted" />
                    </button>
                  ))}
                </div>
              ))}
              {typing && (
                <div className="bubble-row">
                  <div className="bubble bubble-them typing" aria-label="Choco está escribiendo">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
            </div>

            {messages.length === 1 && (
              <div className="assistant-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chip" onClick={() => ask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Pregúntale a Choco…"
                aria-label="Mensaje para Choco"
              />
              <button type="submit" className="send-btn" disabled={!input.trim() || typing} aria-label="Enviar">
                <Send size={18} />
              </button>
            </form>
            <p className="assistant-note t-body-sm">
              {withAI
                ? 'Choco usa IA y solo responde con lo que hay en Choco Plaza. Revisa precios y horarios en el negocio.'
                : 'Modo demo: Choco busca en el catálogo sin IA.'}
            </p>
          </>
        )}
      </section>
    </div>
  );
}
