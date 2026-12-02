import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, ChevronRight, Crown, HelpCircle, LogOut, MapPin, MessageCircle, Package, Plus, Repeat, Star, Store } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { DEMO_MODE } from '../lib/supabase';
import { useApp } from '../state/AppState';
import { Avatar, PageHeader } from '../components/ui';
import AddressForm from '../components/AddressForm';
import { usePrivatePage } from '../lib/seo';

const PRO_BENEFITS = ['Descuentos exclusivos', 'Prioridad en horas de mucha demanda', 'Acceso a las ofertas de empleo'];

export default function Account() {
  usePrivatePage('Mi cuenta');
  const { user, isRealUser, pro, setPro, showToast } = useApp();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [addingAddress, setAddingAddress] = useState(false);

  return (
    <div className="page">
      <PageHeader title="Mi cuenta" back={false} />

      {!isRealUser && (
        <section className="card demo-account">
          <div>
            <h2 className="t-headline-sm">Esta es una cuenta de ejemplo</h2>
            <p className="t-body-sm muted">Ingresa con tu cuenta para ver tus datos, o crea una nueva.</p>
          </div>
          <div className="demo-account-actions">
            <Link to="/ingresar" className="btn btn-primary">
              Ingresar
            </Link>
            <Link to="/registro" className="btn btn-ghost">
              Crear cuenta
            </Link>
          </div>
        </section>
      )}

      <section className="card profile-card">
        <Avatar src={user.avatar} name={user.fullName} size={72} />
        <div>
          <h2 className="t-headline-sm">{user.fullName}</h2>
          {user.phone && <p className="t-body-sm muted">{user.phone}</p>}
          {user.email && <p className="t-body-sm muted">{user.email}</p>}
        </div>
      </section>

      <div className="account-grid">
        <section className="card points-card">
          <div className="points-head">
            <Star size={20} />
            <span className="t-label-lg">Mis puntos</span>
          </div>
          <p className="points-value tnum">{user.loaded ? user.points.toLocaleString('es-CO') : '—'}</p>
          <p className="t-body-sm muted">
            {user.points > 0
              ? 'Sumas 1 punto por cada $1.000 que pagas en Choco Plaza. Canjéalos en tus próximas compras.'
              : 'Aún no tienes puntos. Sumas 1 punto por cada $1.000 que pagas en Choco Plaza, cuando recibes tu pedido.'}
          </p>
        </section>

        <section className={`card pro-card ${pro ? 'is-pro' : ''}`}>
          <div className="points-head">
            <Crown size={20} />
            <span className="t-label-lg">{pro ? 'Eres Choco Plaza PRO' : 'Choco Plaza PRO'}</span>
          </div>
          <ul className="benefits t-body-sm">
            {PRO_BENEFITS.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className="t-body-sm muted">Suscripción mensual. Precio por definir.</p>
          {isRealUser ? (
            !pro && (
              <button className="btn btn-sm btn-ghost" disabled>
                Disponible pronto
              </button>
            )
          ) : (
            <button className={`btn btn-sm ${pro ? 'btn-ghost' : 'btn-primary'}`} onClick={() => setPro(!pro)}>
              {pro ? 'Volver a cuenta gratuita (demo)' : 'Hazte PRO (demo)'}
            </button>
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="t-label-lg card-title">
          <MapPin size={16} /> Mis direcciones
        </h2>
        {user.addresses.length > 0 ? (
          <ul className="address-list">
            {user.addresses.map((a) => (
              <li key={a.id}>
                <strong className="t-label-lg">{a.label}</strong>
                <span className="t-body-sm muted">
                  {a.line}
                  {a.reference && ` · ${a.reference}`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          !addingAddress && <p className="t-body-sm muted address-empty">Agrega una dirección para recibir tus pedidos.</p>
        )}
        {addingAddress ? (
          <AddressForm
            onSaved={() => {
              setAddingAddress(false);
              showToast({ text: 'Dirección guardada' });
            }}
            onCancel={() => setAddingAddress(false)}
          />
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setAddingAddress(true)}>
            <Plus size={16} /> Agregar dirección
          </button>
        )}
      </section>

      <nav className="card menu-list" aria-label="Accesos">
        <Link to="/pedidos">
          <Package size={20} /> Mis pedidos <ChevronRight size={18} />
        </Link>
        <Link to="/chat">
          <MessageCircle size={20} /> Mensajes <ChevronRight size={18} />
        </Link>
        <Link to="/empleos">
          <Briefcase size={20} /> Ofertas de empleo <ChevronRight size={18} />
        </Link>
        <button>
          <HelpCircle size={20} /> Ayuda <ChevronRight size={18} />
        </button>
        {isRealUser && (
          <button
            onClick={async () => {
              await signOut();
              navigate('/ingresar');
            }}
          >
            <LogOut size={20} /> Cerrar sesión <ChevronRight size={18} />
          </button>
        )}
        {DEMO_MODE && (
          <Link to="/demo">
            <Repeat size={20} /> Ver los otros roles (demo) <ChevronRight size={18} />
          </Link>
        )}
      </nav>

      <div className="notice">
        <Store size={18} />
        <p className="t-body-sm">
          ¿Quieres vender en Choco Plaza? Las cuentas de negocio son aparte: se crean con otro registro para que cada panel sea
          simple.
        </p>
      </div>
    </div>
  );
}
