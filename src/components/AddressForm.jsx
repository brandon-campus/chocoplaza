import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useApp } from '../state/AppState';

const LABELS = ['Casa', 'Trabajo', 'Otra'];

/** Formulario para agregar una dirección de entrega. Llama a onSaved(id) al guardar. */
export default function AddressForm({ onSaved, onCancel }) {
  const { addAddress } = useApp();
  const [label, setLabel] = useState('Casa');
  const [line, setLine] = useState('');
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!line.trim()) return;
    setSaving(true);
    const result = await addAddress({ label, line: line.trim(), reference: reference.trim() });
    setSaving(false);
    if (result.error) setError(result.error);
    else onSaved?.(result.id);
  };

  return (
    <form className="form-grid address-form" onSubmit={submit}>
      <div className="chips no-bleed" role="radiogroup" aria-label="Tipo de dirección">
        {LABELS.map((l) => (
          <button type="button" key={l} role="radio" aria-checked={l === label} className={`chip ${l === label ? 'active' : ''}`} onClick={() => setLabel(l)}>
            {l}
          </button>
        ))}
      </div>
      <label className="field">
        <span className="t-label-lg">Dirección</span>
        <input className="input" placeholder="Ej.: Cra. 4 # 25-30, Barrio Roma" value={line} onChange={(e) => setLine(e.target.value)} required />
      </label>
      <label className="field">
        <span className="t-label-lg">Indicaciones para el domiciliario</span>
        <input className="input" placeholder="Ej.: Casa azul, segundo piso" value={reference} onChange={(e) => setReference(e.target.value)} />
      </label>
      {error && (
        <p className="form-error t-body-sm" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
            Cancelar
          </button>
        )}
        <button className="btn btn-primary btn-sm" disabled={saving || !line.trim()}>
          {saving ? <Loader2 size={16} className="spin" /> : 'Guardar dirección'}
        </button>
      </div>
    </form>
  );
}
