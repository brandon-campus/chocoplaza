import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { HOME_BY_ROLE } from '../../auth/types';
import { isRecovering } from '../../lib/recoveryLink';
import { useApp } from '../../state/AppState';
import AuthShell from './AuthShell';
import { useSeo } from '../../lib/seo';

/** Destino del enlace del correo de recuperación. El enlace ya inicia la sesión; acá se escribe la clave nueva. */
export default function NewPassword() {
  useSeo({ title: 'Crear contraseña nueva', noindex: true });
  const { session, profile, loading, updatePassword } = useAuth();
  // AppState está en JavaScript y su contexto no trae tipos
  const { showToast } = useApp() as unknown as { showToast: (toast: { text: string }) => void };
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [canReset] = useState(isRecovering);

  if (loading) {
    return (
      <div className="auth-screen">
        <Loader2 size={32} className="spin" aria-label="Cargando" />
      </div>
    );
  }

  if (!session || !canReset) {
    return (
      <AuthShell title="Este enlace ya no sirve">
        <div className="center-card">
          <span className="auth-icon">
            <ShieldAlert size={36} />
          </span>
          <p className="t-body-md">El enlace venció o ya se usó. Pide uno nuevo y ábrelo apenas te llegue.</p>
          <Link to="/recuperar" className="btn btn-primary btn-block">
            Pedir otro enlace
          </Link>
        </div>
      </AuthShell>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    if (password !== repeat) return setError('Las dos contraseñas no coinciden.');
    setSending(true);
    const err = await updatePassword(password);
    setSending(false);
    if (err) return setError(err);
    showToast({ text: 'Listo: tu contraseña nueva quedó guardada' });
    navigate(profile ? HOME_BY_ROLE[profile.role] : '/', { replace: true });
  };

  return (
    <AuthShell title="Crea tu contraseña nueva" subtitle={`Para la cuenta ${session.user.email ?? ''}`}>
      <form className="form-grid" onSubmit={submit}>
        {/* Para que el gestor de contraseñas actualice la cuenta correcta */}
        <input type="email" autoComplete="username" value={session.user.email ?? ''} readOnly hidden />
        <label className="field">
          <span className="t-label-lg">Contraseña nueva</span>
          <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          <span className="t-body-sm muted">Mínimo 8 caracteres.</span>
        </label>
        <label className="field">
          <span className="t-label-lg">Repite la contraseña</span>
          <input className="input" type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} required />
        </label>
        {error && (
          <p className="form-error t-body-sm" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={sending}>
          {sending ? <Loader2 size={18} className="spin" /> : 'Guardar y entrar'}
        </button>
      </form>
    </AuthShell>
  );
}
