import { useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { Img } from '../components/ui';

/**
 * Área para elegir una foto (cámara o galería del celular).
 * onFile(file) puede ser async: mientras se resuelve se muestra "Subiendo…".
 */
export default function PhotoPicker({ value, onFile, label = 'Subir foto desde el celular', changeLabel = 'Cambiar foto' }) {
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    await onFile(file);
    setBusy(false);
  };

  return (
    <label className={`photo-drop ${value ? 'photo-drop-filled' : ''}`}>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" disabled={busy} />
      {value && <Img src={value} alt="" />}
      {busy ? (
        <span className="photo-drop-overlay">
          <Loader2 size={18} className="spin" /> Subiendo…
        </span>
      ) : value ? (
        <span className="photo-drop-overlay">
          <ImagePlus size={18} /> {changeLabel}
        </span>
      ) : (
        <>
          <ImagePlus size={28} />
          <span className="t-body-sm muted">{label}</span>
        </>
      )}
    </label>
  );
}
