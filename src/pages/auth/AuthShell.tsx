import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark, BrandName, useSite } from '../../state/SiteContent';

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { tagline } = useSite().content.brand;
  return (
    <div className="auth-screen">
      <div className="auth-card">
        <Link to="/" className="logo" aria-label="Ir al inicio">
          <BrandMark />
          <BrandName />
        </Link>
        {tagline && <p className="t-body-sm muted auth-tagline">{tagline}</p>}
        <div>
          <h1 className="t-headline-md">{title}</h1>
          {subtitle && <p className="t-body-md muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
