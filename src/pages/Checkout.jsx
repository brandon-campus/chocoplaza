import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Building2, CreditCard, Loader2, Lock, MapPin, Plus, Smartphone, Star, Wallet } from 'lucide-react';
import AddressForm from '../components/AddressForm';
import { useCatalog } from '../state/Catalog';
import { money } from '../lib/format';
import { useApp } from '../state/AppState';
import { PageHeader } from '../components/ui';
import { usePrivatePage } from '../lib/seo';

const METHODS = [
  { id: 'PSE', label: 'PSE', hint: 'Débito desde tu cuenta bancaria', icon: Building2 },
  { id: 'Nequi', label: 'Nequi', hint: 'Confirma el pago en tu app', icon: Smartphone },
  { id: 'Daviplata', label: 'Daviplata', hint: 'Confirma el pago en tu app', icon: Smartphone },
  { id: 'Bancolombia A la Mano', label: 'Bancolombia A la Mano', hint: 'Confirma el pago en tu app', icon: Wallet },
  { id: 'Tarjeta', label: 'Tarjeta débito o crédito', hint: 'Visa, Mastercard', icon: CreditCard },
];

export default function Checkout() {
  usePrivatePage('Confirmar pedido');
  const { cartGroups, cartTotal, user, placeOrder } = useApp();
  const { getBusiness } = useCatalog();
  const navigate = useNavigate();
  const [chosenAddress, setChosenAddress] = useState(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [method, setMethod] = useState('PSE');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(null);

  if (!cartGroups.length && !paying) return <Navigate to="/carrito" replace />;

  // Las direcciones de una cuenta real llegan de Supabase después del primer render.
  const addressId = chosenAddress ?? user.addresses[0]?.id;
  const setAddressId = setChosenAddress;
  const showAddressForm = addingAddress || (user.loaded && user.addresses.length === 0);
  const points = Math.floor(cartTotal / 1000);

  const pay = async () => {
    if (!addressId || paying) return;
    setPaying(true);
    setPayError(null);
    // Pago simulado hasta conectar la pasarela: el servidor crea el pedido ya pagado.
    const result = await placeOrder({ addressId, method });
    if (result.error) {
      setPaying(false);
      setPayError(result.error);
      return;
    }
    navigate(`/pedido-confirmado?ids=${result.ids.join(',')}&puntos=${points}`, { replace: true });
  };

  return (
    <div className="page">
      <PageHeader title="Pagar" />
      <div className="checkout-layout">
        <div className="stack">
          <section className="card">
            <h2 className="t-headline-sm card-title">
              <MapPin size={18} /> Dirección de entrega
            </h2>
            <div className="radio-list">
              {user.addresses.map((a) => (
                <label key={a.id} className={`radio-card ${a.id === addressId ? 'selected' : ''}`}>
                  <input type="radio" name="address" checked={a.id === addressId} onChange={() => setAddressId(a.id)} />
                  <span>
                    <strong className="t-label-lg">{a.label}</strong>
                    <span className="t-body-sm muted">
                      {a.line}
                      {a.reference && ` · ${a.reference}`}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {showAddressForm ? (
              <AddressForm
                onSaved={(id) => {
                  setAddressId(id);
                  setAddingAddress(false);
                }}
                onCancel={user.addresses.length ? () => setAddingAddress(false) : undefined}
              />
            ) : (
              <button className="btn btn-ghost btn-sm add-address-btn" onClick={() => setAddingAddress(true)}>
                <Plus size={16} /> Otra dirección
              </button>
            )}
          </section>

          <section className="card">
            <h2 className="t-headline-sm card-title">Tu pedido</h2>
            {cartGroups.map((g) => (
              <div key={g.businessId} className="order-summary-group">
                <strong className="t-label-lg">{getBusiness(g.businessId).name}</strong>
                <ul className="t-body-sm">
                  {g.lines.map((l) => (
                    <li key={`${l.productId}-${l.variantId}`}>
                      <span>
                        {l.qty} × {l.product.name} <span className="muted">({l.variant.label})</span>
                      </span>
                      <span className="tnum">{money(l.total)}</span>
                    </li>
                  ))}
                  <li className="muted">
                    <span>Domicilio</span>
                    <span className="tnum">{money(g.deliveryFee)}</span>
                  </li>
                </ul>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 className="t-headline-sm card-title">Método de pago</h2>
            <div className="radio-list">
              {METHODS.map(({ id, label, hint, icon: Icon }) => (
                <label key={id} className={`radio-card ${id === method ? 'selected' : ''}`}>
                  <input type="radio" name="method" checked={id === method} onChange={() => setMethod(id)} />
                  <Icon size={20} className="radio-icon" />
                  <span>
                    <strong className="t-label-lg">{label}</strong>
                    <span className="t-body-sm muted">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="t-body-sm muted secure-note">
              <Lock size={14} /> Pago simulado: todavía no se cobra nada. La pasarela de pago real se conecta en la fase 5.
            </p>
          </section>
        </div>

        <aside className="card summary">
          <h2 className="t-headline-sm">Resumen</h2>
          <dl className="totals">
            {cartGroups.map((g) => (
              <div key={g.businessId}>
                <dt className="clamp-1">{getBusiness(g.businessId).name}</dt>
                <dd className="tnum">{money(g.total)}</dd>
              </div>
            ))}
            <div className="grand">
              <dt>Total</dt>
              <dd className="tnum">{money(cartTotal)}</dd>
            </div>
          </dl>
          {payError && (
            <p className="form-error t-body-sm" role="alert">
              {payError}
            </p>
          )}
          <p className="points-note t-body-sm">
            <Star size={16} /> Ganarás <strong>{points} puntos</strong> cuando recibas tu pedido.
          </p>
          <button className="btn btn-primary btn-block desktop-only" onClick={pay} disabled={paying || !addressId}>
            {paying ? <><Loader2 size={18} className="spin" /> Procesando pago…</> : <>Pagar {money(cartTotal)}</>}
          </button>
        </aside>
      </div>

      <div className="action-bar mobile-only">
        <button className="btn btn-primary btn-block" onClick={pay} disabled={paying || !addressId}>
          {paying ? <><Loader2 size={18} className="spin" /> Procesando pago…</> : <>Pagar <span className="tnum">{money(cartTotal)}</span> con {method}</>}
        </button>
      </div>
    </div>
  );
}
