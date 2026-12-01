import { STATUS_LABELS } from '../data/mock';

export function StatusChip({ status }) {
  return <span className={`status-chip status-${status}`}>{STATUS_LABELS[status]}</span>;
}

export function StatTile({ label, value, hint, icon: Icon }) {
  return (
    <div className="card stat-tile">
      <span className="stat-label t-label-md">
        {Icon && <Icon size={16} />} {label}
      </span>
      <span className="stat-value tnum">{value}</span>
      {hint && <span className="t-body-sm muted">{hint}</span>}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      {label && <span className="t-label-lg">{label}</span>}
    </label>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="t-label-lg">{label}</span>
      {children}
      {hint && <span className="t-body-sm muted">{hint}</span>}
    </label>
  );
}
