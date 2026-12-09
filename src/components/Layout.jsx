import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bot, Briefcase, CheckCircle2, Home, LogIn, MapPin, Megaphone, MessageCircle, Package, Search, ShoppingCart, User, X } from 'lucide-react';
import { useApp } from '../state/AppState';
import ChocoAssistant from './ChocoAssistant';
import { Avatar } from './ui';
import { DEMO_MODE } from '../lib/supabase';
import { BrandMark, BrandName, useSite } from '../state/SiteContent';
import { announcementIsLive } from '../state/siteDefaults';

const NAV = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/pedidos', label: 'Pedidos', icon: Package },
  { to: '/chat', label: 'Mensajes', icon: MessageCircle, badge: 'unread' },
  { to: '/empleos', label: 'Empleos', icon: Briefcase, desktopOnly: true },
  { to: '/cuenta', label: 'Mi cuenta', icon: User },
];

// Pantallas con barra de acción fija abajo: ahí el botón flotante de Choco estorbaría.
// El asistente sigue disponible desde la barra superior.
const HIDE_FAB = [/^\/carrito/, /^\/checkout/, /^\/producto\//, /^\/chat\/.+/];

function Logo() {
  const { content } = useSite();
  return (
    <Link to="/" className="logo" aria-label={`${content.brand.name}, inicio`}>
      <BrandMark />
      <BrandName />
    </Link>
  );
}

/** Anuncio general que publica el admin (con fechas de inicio y fin). Se puede cerrar por la sesión. */
function AnnouncementBar() {
  const { content } = useSite();
  const a = content.announcement;
  const [now] = useState(() => Date.now());
  const key = `anuncio:${a.text}`;
  const [closedKey, setClosedKey] = useState(null);
  if (!announcementIsLive(a, now) || closedKey === key || sessionStorage.getItem(key) === '1') return null;
  const internal = a.linkUrl?.startsWith('/');
  const external = /^https:///.test(a.linkUrl ?? '');
  return (
    <div className="announcement-bar" role="note">
      <Megaphone size={16} aria-hidden="true" />
      <span className="announcement-text">{a.text}</span>
      {internal && <Link to={a.linkUrl}>{a.linkLabel || 'Ver más'}</Link>}
      {external && (
        <a href={a.linkUrl} target="_blank" rel="noopener noreferrer">
          {a.linkLabel || 'Ver más'}
        </a>
      )}
      <button
        className="announcement-close"
        aria-label="Cerrar anuncio"
        onClick={() => {
          sessionStorage.setItem(key, '1');
          setClosedKey(key);
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

function HeaderSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <form
      className="header-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(`/buscar?q=${encodeURIComponent(q.trim())}`);
        setQ('');
      }}
    >
      <Search size={18} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca negocios o productos" aria-label="Buscar" />
    </form>
  );
}

export default function Layout() {
  const { cartCount, unreadCount, setAssistantOpen, user, isRealUser, pro, toast } = useApp();
  const location = useLocation();
  const showFab = !HIDE_FAB.some((r) => r.test(location.pathname));

  useEffect(() => {
    // Al cambiar de pantalla se sube de golpe (el scroll suave aquí se vería como un salto)
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="shell">
      {/* Barra lateral: solo escritorio */}
      <aside className="sidebar">
        <Logo />
        <nav className="side-nav" aria-label="Principal">
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className="side-link">
              <Icon size={20} />
              <span>{label}</span>
              {badge === 'unread' && unreadCount > 0 && <span className="count">{unreadCount}</span>}
            </NavLink>
          ))}
        </nav>
        <button className="side-choco" onClick={() => setAssistantOpen(true)}>
          <span className="side-choco-icon">
            <Bot size={20} />
          </span>
          <span>
            <strong>Pregúntale a Choco</strong>
            <small>Tu asistente para encontrar lo que necesitas</small>
          </span>
        </button>
        {isRealUser ? (
          <Link to="/cuenta" className="side-user">
            <Avatar src={user.avatar} name={user.fullName} />
            <span>
              <strong>{user.fullName}</strong>
              <small>{pro ? 'Choco Plaza PRO' : 'Cuenta gratuita'}</small>
            </span>
          </Link>
        ) : (
          <div className="side-login">
            <Link to="/ingresar" className="btn btn-primary btn-block">
              <LogIn size={18} /> Ingresar
            </Link>
            <Link to="/registro" className="side-register">
              Crear cuenta
            </Link>
          </div>
        )}
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-mobile-brand">
            <Logo />
          </div>
          <div className="topbar-location">
            <MapPin size={16} />
            <span>Quibdó</span>
          </div>
          <HeaderSearch />
          <div className="topbar-actions">
            <button className="icon-btn topbar-choco" onClick={() => setAssistantOpen(true)} aria-label="Abrir asistente Choco">
              <Bot size={22} />
            </button>
            <Link to="/carrito" className="icon-btn" aria-label={`Carrito, ${cartCount} productos`}>
              {/* La key hace que el ícono y el contador salten cada vez que cambia la cantidad */}
              <span key={cartCount} className={cartCount > 0 ? 'cart-bump' : undefined} style={{ display: 'inline-flex' }}>
                <ShoppingCart size={22} />
              </span>
              {cartCount > 0 && (
                <span key={`n${cartCount}`} className="dot-count">
                  {cartCount}
                </span>
              )}
            </Link>
            {!isRealUser && (
              <Link to="/ingresar" className="topbar-login">
                <LogIn size={18} />
                <span>Ingresar</span>
              </Link>
            )}
          </div>
        </header>

        {!isRealUser && DEMO_MODE && (
          <div className="demo-banner" role="note">
            <span>
              <strong>Estás viendo la demo</strong> con datos de ejemplo.
            </span>
            <span className="demo-banner-actions">
              <Link to="/ingresar">Ingresar</Link>
              <Link to="/registro">Crear cuenta</Link>
              <Link to="/demo">Otros roles</Link>
            </span>
          </div>
        )}

        <AnnouncementBar />

        <main className="content">
          <div key={location.pathname} className="route-enter">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Navegación inferior: solo celular */}
      <nav className="bottom-nav" aria-label="Principal">
        {NAV.filter((n) => !n.desktopOnly).map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end} className="bottom-link">
            <span className="bottom-icon">
              <Icon size={22} />
              {badge === 'unread' && unreadCount > 0 && <span className="dot-count">{unreadCount}</span>}
            </span>
            <span>{label === 'Mi cuenta' ? 'Cuenta' : label}</span>
          </NavLink>
        ))}
      </nav>

      {showFab && (
        <button className="choco-fab" onClick={() => setAssistantOpen(true)} aria-label="Abrir asistente Choco">
          <Bot size={24} />
          <span>Choco</span>
        </button>
      )}

      <ChocoAssistant />

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          <span>{toast.text}</span>
          {toast.to && (
            <Link to={toast.to} className="toast-link">
              {toast.linkLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
