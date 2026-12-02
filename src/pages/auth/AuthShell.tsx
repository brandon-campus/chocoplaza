import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="auth-screen">
      <div className="auth-card">
        <Link to="/" className="logo" aria-label="Choco Plaza, inicio">
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-text">Choco Plaza</span>
        </Link>
        <div>
          <h1 className="t-headline-md">{title}</h1>
          {subtitle && <p className="t-body-md muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
