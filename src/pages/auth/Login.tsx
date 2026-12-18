import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { HOME_BY_ROLE } from '../../auth/types';
import AuthShell from './AuthShell';
import { useSeo } from '../../lib/seo';

export default function Login() {
  useSeo({ title: 'Ingresar', description: 'Ingresa a tu cuenta de Chocó Plaza para pedir, chatear con los negocios y seguir tus pedidos.', noindex: true });
  const { signIn, session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  // Con sesión y perfil cargado, va a la pantalla de su rol (o a la que pidió).
  useEffect(() => {
    if (!loading && session && profile) {
      const next = params.get('next');
      navigate(next && next.startsWith('/') ? next : HOME_BY_ROLE[profile.role], { replace: true });
    }
  }, [loading, session, profile, params, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(await signIn(email.trim(), password));
    setSending(false);
  };

  return (
    <AuthShell title="Ingresar" subtitle="Usa el correo con el que te registraste.">
      <form className="form-grid" onSubmit={submit}>
        <label className="field">
          <span className="t-label-lg">Correo</span>
          <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span className="t-label-lg">Contraseña</span>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && (
          <p className="form-error t-body-sm" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={sending}>
          {sending ? <Loader2 size={18} className="spin" /> : 'Ingresar'}
        </button>
      </form>
      <p className="t-body-sm center">
        <Link to="/recuperar" state={{ email: email.trim() }} className="link t-label-lg">
          ¿Olvidaste tu contraseña?
        </Link>
      </p>
      <p className="t-body-sm center">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="link t-label-lg">
          Regístrate
        </Link>
      </p>
    </AuthShell>
  );
}
