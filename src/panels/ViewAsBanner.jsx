import { useNavigate } from 'react-router-dom';
import { Eye, X } from 'lucide-react';
import { useViewAs } from '../auth/ViewAs';

/** Franja fija del modo "Ver como": recuerda que es solo lectura y vuelve a la ficha del actor en el admin. */
export default function ViewAsBanner() {
  const { viewAs, stop } = useViewAs();
  const navigate = useNavigate();
  if (!viewAs) return null;

  const back = viewAs.kind === 'negocio' ? `/admin/negocios/${viewAs.id}` : `/admin/domiciliarios/${viewAs.id}`;
  const exit = () => {
    stop();
    navigate(back);
  };

  return (
    <div className="view-as-banner" role="status">
      <Eye size={18} aria-hidden="true" />
      <p className="t-body-sm">
        Estás viendo el panel de <strong>{viewAs.name}</strong> como administrador. <span className="view-as-hint">Solo lectura.</span>
      </p>
      <button className="btn btn-sm view-as-exit" onClick={exit}>
        <X size={16} /> Salir
      </button>
    </div>
  );
}
