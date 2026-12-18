import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import AuthShell from './AuthShell';
import { useSeo } from '../../lib/seo';

/** Pide el correo y envía el enlace para crear una clave nueva. */
export default function ForgotPassword() {
  useSeo({ title: 'Recuperar contraseña', noindex: true });
  const { requestPasswordReset } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState<string>(state?.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    const err = await requestPasswordReset(email.trim());
    setSending(false);
    setError(err);
    if (!err) setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <AuthShell title="Revisa tu correo">
        <div className="center-card">
          <span className="auth-icon">
            <MailCheck size={36} />
          </span>
          {/* No se dice si la cuenta existe: así nadie puede averiguar qué correos están registrados */}
          <p className="t-body-md">
            Si <strong>{sentTo}</strong> tiene una cuenta, te enviamos un enlace para crear una contraseña nueva.
          </p>
          <p className="t-body-sm muted">Puede tardar unos minutos. Si no lo ves, mira en la carpeta de spam y usa siempre el correo más reciente.</p>
          <Link to="/ingresar" className="btn btn-primary btn-block">
            Volver a ingresar
          </Link>
          <button className="link t-label-lg" onClick={() => setSentTo(null)}>
            No me llegó: probar otra vez
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Recuperar contraseña" subtitle="Escribe el correo de tu cuenta y te enviamos un enlace para crear una contraseña nueva.">
      <form className="form-grid" onSubmit={submit}>
        <label className="field">
          <span className="t-label-lg">Correo</span>
          <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        {error && (
          <p className="form-error t-body-sm" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={sending}>
          {sending ? <Loader2 size={18} className="spin" /> : 'Enviar enlace'}
        </button>
      </form>
      <p className="t-body-sm center">
        <Link to="/ingresar" className="link t-label-lg">
          Volver a ingresar
        </Link>
      </p>
    </AuthShell>
  );
}
