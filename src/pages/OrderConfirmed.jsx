import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Star } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { useApp } from '../state/AppState';
import { usePrivatePage } from '../lib/seo';

export default function OrderConfirmed() {
  usePrivatePage('Pedido confirmado');
  const [params] = useSearchParams();
  const { orders } = useApp();
  const { getBusiness } = useCatalog();
  const ids = (params.get('ids') ?? '').split(',').filter(Boolean);
  const points = Number(params.get('puntos') ?? 0);
  const created = orders.filter((o) => ids.includes(o.id));

  return (
    <div className="page confirm-page">
      <div className="confirm-icon">
        <CheckCircle2 size={48} />
      </div>
      <h1 className="t-headline-lg">¡Pago aprobado!</h1>
      <p className="t-body-lg muted">
        {created.length > 1 ? 'Tus pedidos llegaron' : 'Tu pedido llegó'} al negocio. Te avisamos cuando esté listo y salga el
        domiciliario.
      </p>

      <div className="card confirm-list">
        {created.map((o) => (
          <Link key={o.id} to={`/pedidos/${o.id}`} className="confirm-row">
            <span className="t-label-lg">{getBusiness(o.businessId).name}</span>
            <span className="t-body-sm muted">Pedido {o.id}</span>
          </Link>
        ))}
      </div>

      {points > 0 && (
        <p className="points-note t-body-sm">
          <Star size={16} /> Sumarás <strong>{points} puntos</strong> cuando recibas tu pedido.
        </p>
      )}

      <div className="confirm-actions">
        <Link to={created.length === 1 ? `/pedidos/${created[0].id}` : '/pedidos'} className="btn btn-primary">
          Seguir mi pedido
        </Link>
        <Link to="/" className="btn btn-ghost">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
