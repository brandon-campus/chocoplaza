import { Link, Navigate } from 'react-router-dom';
import { DEMO_MODE } from '../lib/supabase';
import { Bike, ChevronRight, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { usePrivatePage } from '../lib/seo';

const ROLES = [
  { to: '/', icon: ShoppingBag, title: 'Comprador', text: 'Isabel Mena compra en los negocios de Quibdó.', device: 'Celular y computador' },
  { to: '/proveedor', icon: Store, title: 'Negocio', text: 'Carnicería El Buen Corte recibe pedidos y administra su catálogo.', device: 'Celular y computador' },
  { to: '/domiciliario', icon: Bike, title: 'Domiciliario', text: 'Wilmer Rentería acepta y entrega pedidos.', device: 'Solo celular' },
  { to: '/admin', icon: ShieldCheck, title: 'Administrador', text: 'El equipo de Choco Plaza opera la plataforma.', device: 'Solo computador' },
];

export default function DemoRoles() {
  usePrivatePage('Demo');
  // El selector de roles es solo para el prototipo
  if (!DEMO_MODE) return <Navigate to="/" replace />;
  return (
    <div className="demo-roles">
      <div className="demo-roles-inner">
        <div className="logo">
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-text">Choco Plaza</span>
        </div>
        <h1 className="t-headline-lg">Prototipo: elige un rol</h1>
        <p className="t-body-md muted">
          En la plataforma real cada rol es una cuenta distinta con su propio inicio de sesión. Aquí puedes pasar de uno a
          otro para ver cómo se conectan: un pedido que hace el comprador le llega al negocio, luego al domiciliario, y el
          comprador ve cada cambio.
        </p>
        <div className="stack">
          {ROLES.map(({ to, icon: Icon, title, text, device }) => (
            <Link key={to} to={to} className="card role-card">
              <span className="role-icon">
                <Icon size={24} />
              </span>
              <span className="role-text">
                <strong className="t-label-lg">{title}</strong>
                <span className="t-body-sm muted">{text}</span>
                <span className="t-label-sm role-device">{device}</span>
              </span>
              <ChevronRight size={20} className="muted" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
