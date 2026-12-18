import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bike, ChevronLeft, ChevronRight, Loader2, MailCheck, ShoppingBag, Store } from 'lucide-react';
import { useAuth, type SignUpInput } from '../../auth/AuthProvider';
import AuthShell from './AuthShell';
import { useSeo } from '../../lib/seo';

type RegRole = SignUpInput['role'];

const ROLES: { id: RegRole; title: string; text: string; icon: typeof Store }[] = [
  { id: 'comprador', title: 'Quiero comprar', text: 'Pide a los negocios de Quibdó y recibe en tu casa.', icon: ShoppingBag },
  { id: 'negocio', title: 'Tengo un negocio', text: 'Vende en Chocó Plaza. Verificamos tu negocio antes de publicarlo.', icon: Store },
  { id: 'domiciliario', title: 'Quiero ser domiciliario', text: 'Entrega pedidos. Revisamos tus documentos antes de activarte.', icon: Bike },
];

const CATEGORIES = [
  { slug: 'alimentacion', name: 'Alimentación' },
  { slug: 'comercio', name: 'Comercio general' },
  { slug: 'hoteleria', name: 'Hotelería' },
  { slug: 'servicios', name: 'Servicios profesionales' },
];

export default function Register() {
  useSeo({ title: 'Crear cuenta', description: 'Crea tu cuenta en Chocó Plaza: compra en los negocios de Quibdó, registra tu negocio para vender en línea o trabaja como domiciliario.' });
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<RegRole | null>(null);
  const [form, setForm] = useState<Record<string, string>>({ category: 'alimentacion', vehicle: 'Moto' });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = (key: string) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role) return;
    if ((form.password ?? '').length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    const extra: Record<string, string> =
      role === 'negocio'
        ? { business_name: form.business_name ?? '', category: form.category, subcategory: form.subcategory ?? '', address: form.address ?? '', zone: form.zone ?? '' }
        : role === 'domiciliario'
          ? { document_id: form.document_id ?? '', vehicle: form.vehicle, plate: form.plate ?? '' }
          : {};
    setSending(true);
    const err = await signUp({
      role,
      email: (form.email ?? '').trim(),
      password: form.password,
      fullName: (form.full_name ?? '').trim(),
      phone: (form.phone ?? '').trim(),
      extra,
    });
    setSending(false);
    if (err) setError(err);
    else setSentTo((form.email ?? '').trim());
  };

  if (sentTo) {
    return (
      <AuthShell title="Revisa tu correo">
        <div className="center-card">
          <span className="auth-icon">
            <MailCheck size={36} />
          </span>
          <p className="t-body-md">
            Te enviamos un enlace a <strong>{sentTo}</strong>. Ábrelo para confirmar tu cuenta y después ingresa.
          </p>
          {/* Con un correo ya registrado Supabase no avisa ni envía nada: se ofrece la salida correcta */}
          <p className="t-body-sm muted">
            ¿No te llega? Si ya tenías una cuenta con este correo,{' '}
            <Link to="/recuperar" state={{ email: sentTo }} className="link">
              recupera tu contraseña
            </Link>
            .
          </p>
          <button className="btn btn-primary btn-block" onClick={() => navigate('/ingresar')}>
            Ir a ingresar
          </button>
        </div>
      </AuthShell>
    );
  }

  if (!role) {
    return (
      <AuthShell title="Crear cuenta" subtitle="Cada cuenta tiene un solo uso. Si quieres comprar y vender, crea dos cuentas.">
        <div className="stack">
          {ROLES.map(({ id, title, text, icon: Icon }) => (
            <button key={id} className="card role-card" onClick={() => setRole(id)}>
              <span className="role-icon">
                <Icon size={24} />
              </span>
              <span className="role-text">
                <strong className="t-label-lg">{title}</strong>
                <span className="t-body-sm muted">{text}</span>
              </span>
              <ChevronRight size={20} className="muted" />
            </button>
          ))}
        </div>
        <p className="t-body-sm center">
          ¿Ya tienes cuenta?{' '}
          <Link to="/ingresar" className="link t-label-lg">
            Ingresa
          </Link>
        </p>
      </AuthShell>
    );
  }

  const current = ROLES.find((r) => r.id === role)!;

  return (
    <AuthShell title={current.title}>
      <button className="link t-label-lg back-link" onClick={() => setRole(null)}>
        <ChevronLeft size={16} /> Cambiar tipo de cuenta
      </button>
      <form className="form-grid" onSubmit={submit}>
        <label className="field">
          <span className="t-label-lg">{role === 'negocio' ? 'Nombre del responsable' : 'Nombre completo'}</span>
          <input className="input" autoComplete="name" value={form.full_name ?? ''} onChange={set('full_name')} required />
        </label>

        {role === 'negocio' && (
          <>
            <label className="field">
              <span className="t-label-lg">Nombre del negocio</span>
              <input className="input" value={form.business_name ?? ''} onChange={set('business_name')} required />
            </label>
            <div className="form-row">
              <label className="field">
                <span className="t-label-lg">Categoría</span>
                <select className="input" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="t-label-lg">Tipo de negocio</span>
                <input className="input" placeholder="Ej.: Carnicería" value={form.subcategory ?? ''} onChange={set('subcategory')} required />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span className="t-label-lg">Dirección</span>
                <input className="input" value={form.address ?? ''} onChange={set('address')} required />
              </label>
              <label className="field">
                <span className="t-label-lg">Barrio</span>
                <input className="input" value={form.zone ?? ''} onChange={set('zone')} required />
              </label>
            </div>
          </>
        )}

        {role === 'domiciliario' && (
          <>
            <label className="field">
              <span className="t-label-lg">Número de cédula</span>
              <input className="input" inputMode="numeric" value={form.document_id ?? ''} onChange={set('document_id')} required />
            </label>
            <div className="form-row">
              <label className="field">
                <span className="t-label-lg">Vehículo</span>
                <select className="input" value={form.vehicle} onChange={set('vehicle')}>
                  <option>Moto</option>
                  <option>Bicicleta</option>
                  <option>Carro</option>
                  <option>A pie</option>
                </select>
              </label>
              <label className="field">
                <span className="t-label-lg">Placa (si aplica)</span>
                <input className="input" value={form.plate ?? ''} onChange={set('plate')} />
              </label>
            </div>
          </>
        )}

        <label className="field">
          <span className="t-label-lg">Celular</span>
          <input className="input" type="tel" inputMode="tel" autoComplete="tel" value={form.phone ?? ''} onChange={set('phone')} required />
        </label>
        <label className="field">
          <span className="t-label-lg">Correo</span>
          <input className="input" type="email" autoComplete="email" value={form.email ?? ''} onChange={set('email')} required />
        </label>
        <label className="field">
          <span className="t-label-lg">Contraseña</span>
          <input className="input" type="password" autoComplete="new-password" value={form.password ?? ''} onChange={set('password')} required minLength={8} />
          <span className="t-body-sm muted">Mínimo 8 caracteres.</span>
        </label>

        {error && (
          <p className="form-error t-body-sm" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={sending}>
          {sending ? <Loader2 size={18} className="spin" /> : 'Crear cuenta'}
        </button>
      </form>
    </AuthShell>
  );
}
