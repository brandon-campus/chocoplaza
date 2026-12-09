import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Clock, Loader2, ShieldAlert } from 'lucide-react';
import { DEMO_MODE } from '../lib/supabase';
import { useAuth } from './AuthProvider';
import { useViewAs } from './ViewAs';
import { HOME_BY_ROLE, type Role } from './types';

/**
 * Protege un área por rol (una cuenta = un rol).
 * En modo demo deja pasar a todos, para mostrar el prototipo sin cuentas.
 */
export default function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session, profile, verification, loading, signOut } = useAuth();
  const location = useLocation();
  const { viewAs } = useViewAs();

  if (loading) {
    return (
      <div className="auth-screen">
        <Loader2 size={32} className="spin" aria-label="Cargando" />
      </div>
    );
  }

  // Modo demo: sin sesión se ve el prototipo. Con sesión real siempre se exigen rol y verificación.
  if (!session && DEMO_MODE) return <>{children}</>;

  if (!session) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/ingresar?next=${next}`} replace />;
  }

  if (!profile) {
    return (
      <AuthMessage icon={<ShieldAlert size={36} />} title="No encontramos tu perfil">
        <p className="t-body-md muted">Tu cuenta existe, pero no tiene perfil. Escríbenos para revisarlo.</p>
        <button className="btn btn-ghost" onClick={signOut}>
          Cerrar sesión
        </button>
      </AuthMessage>
    );
  }

  // El admin en "Ver como" entra al panel del negocio o del domiciliario que eligió (solo lectura)
  if (profile.role === 'admin' && viewAs?.kind === role) return <>{children}</>;

  if (profile.role !== role) {
    if (role === 'comprador') {
      // Una cuenta de negocio, domiciliario o admin no compra: se le explica en vez de redirigir sin aviso.
      return (
        <AuthMessage icon={<ShieldAlert size={36} />} title="Esta sección es para compradores">
          <p className="t-body-md muted">
            Iniciaste sesión con una cuenta de {profile.role}. Para comprar, usa una cuenta de comprador.
          </p>
          <Link to={HOME_BY_ROLE[profile.role]} className="btn btn-primary">
            Ir a mi panel
          </Link>
        </AuthMessage>
      );
    }
    return <Navigate to={HOME_BY_ROLE[profile.role]} replace />;
  }

  if ((role === 'negocio' || role === 'domiciliario') && verification !== 'verificado') {
    const suspended = verification === 'suspendido' || verification === 'rechazado';
    return (
      <AuthMessage
        icon={suspended ? <ShieldAlert size={36} /> : <Clock size={36} />}
        title={suspended ? 'Tu cuenta no está activa' : 'Estamos revisando tu cuenta'}
      >
        <p className="t-body-md muted">
          {suspended
            ? 'El equipo de Choco Plaza desactivó esta cuenta. Escríbenos si crees que es un error.'
            : role === 'negocio'
              ? 'El equipo de Choco Plaza verifica cada negocio antes de que pueda vender. Te avisamos cuando esté listo.'
              : 'El equipo de Choco Plaza revisa tus documentos antes de que puedas recibir pedidos. Te avisamos cuando esté listo.'}
        </p>
        <button className="btn btn-ghost" onClick={signOut}>
          Cerrar sesión
        </button>
      </AuthMessage>
    );
  }

  return <>{children}</>;
}

export function AuthMessage({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="auth-screen">
      <div className="auth-card center-card">
        <span className="auth-icon">{icon}</span>
        <h1 className="t-headline-md">{title}</h1>
        {children}
        <Link to="/" className="link t-label-lg">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
