import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2, LogOut, Monitor, Repeat } from 'lucide-react';
import { useApp } from '../state/AppState';
import { useAuth } from '../auth/AuthProvider';
import { DEMO_MODE } from '../lib/supabase';
import { usePrivatePage } from '../lib/seo';
import { useViewAs } from '../auth/ViewAs';
import ViewAsBanner from './ViewAsBanner';
import { BrandMark, BrandName } from '../state/SiteContent';

/**
 * Layout de los paneles de negocio, domiciliario y administrador.
 * - provider: barra lateral en escritorio, navegación inferior en celular.
 * - courier: solo celular (en escritorio se muestra en un marco angosto).
 * - admin: solo escritorio (en celular avisa que se use un computador).
 */
export default function PanelLayout({ variant, label, nav, mobileNav = nav, user }) {
  usePrivatePage(label);
  const location = useLocation();
  const { toast } = useApp();
  const { signOut } = useAuth();
  const { active: viewAsActive } = useViewAs();
  const viewing = viewAsActive && variant !== 'admin';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const showSidebar = variant !== 'courier';
  const showBottomNav = variant !== 'admin';

  return (
    <div className={`shell panel-shell panel-${variant}`}>
      {showSidebar && (
        <aside className="sidebar">
          <div className="logo panel-logo">
            <BrandMark />
            <span>
              <BrandName />
              <small className="panel-label">{label}</small>
            </span>
          </div>
          <nav className="side-nav" aria-label={label}>
            {nav.map(({ to, label: text, icon: Icon, end, count }) => (
              <NavLink key={to} to={to} end={end} className="side-link">
                <Icon size={20} />
                <span>{text}</span>
                {count > 0 && <span className="count">{count}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="side-user panel-user">
            {user.avatar ? <img src={user.avatar} alt="" /> : <span className="avatar-initials">{user.name.slice(0, 1)}</span>}
            <span>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
          </div>
          {DEMO_MODE && (
            <Link to="/demo" className="side-link demo-switch">
              <Repeat size={18} /> <span>Cambiar de rol (demo)</span>
            </Link>
          )}
        </aside>
      )}

      <div className="main">
        {viewing && <ViewAsBanner />}
        <header className="topbar panel-topbar">
          <div className="topbar-mobile-brand">
            <div className="logo">
              <BrandMark />
              <span>
                <BrandName />
                <small className="panel-label">{label}</small>
              </span>
            </div>
          </div>
          <div className="panel-topbar-desktop">
            <strong className="t-label-lg">{user.name}</strong>
            <span className="t-body-sm muted">{user.role}</span>
          </div>
          {viewing ? null : DEMO_MODE ? (
            <Link to="/demo" className="icon-btn demo-switch-mobile" aria-label="Cambiar de rol (demo)">
              <Repeat size={20} />
            </Link>
          ) : (
            <button className="icon-btn panel-logout" onClick={signOut} aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut size={20} />
            </button>
          )}
        </header>

        {variant === 'admin' && (
          <div className="admin-mobile-block">
            <Monitor size={40} />
            <h1 className="t-headline-md">El panel de administración se usa en computador</h1>
            <p className="t-body-md muted">Ábrelo desde una pantalla de al menos 1024 px de ancho.</p>
            <Link to="/demo" className="btn btn-primary">
              Ver otros roles
            </Link>
          </div>
        )}

        <main className="content panel-content">
          <div key={location.pathname} className="route-enter">
            <Outlet />
          </div>
        </main>
      </div>

      {showBottomNav && (
        <nav className="bottom-nav" aria-label={label} style={{ gridTemplateColumns: `repeat(${mobileNav.length}, 1fr)` }}>
          {mobileNav.map(({ to, label: text, short, icon: Icon, end, count }) => (
            <NavLink key={to} to={to} end={end} className="bottom-link">
              <span className="bottom-icon">
                <Icon size={22} />
                {count > 0 && <span className="dot-count">{count}</span>}
              </span>
              <span>{short ?? text}</span>
            </NavLink>
          ))}
        </nav>
      )}

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
