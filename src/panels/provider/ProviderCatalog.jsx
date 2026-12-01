import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Loader2, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { money } from '../../lib/format';
import { getPlan } from '../../data/panelMock';
import { useApp } from '../../state/AppState';
import { EmptyState, Img, PageHeader } from '../../components/ui';
import PhotoPicker from '../PhotoPicker';
import { Field, Switch } from '../shared';
import { useProvider } from './ProviderRoot';

export function ProviderCatalog() {
  const { catalog, setProductActive, business } = useProvider();
  const { showToast } = useApp();
  const plan = getPlan(business.plan);
  const activeCount = catalog.filter((p) => p.active).length;
  const atLimit = plan.productLimit !== null && activeCount >= plan.productLimit;

  return (
    <div className="page">
      <PageHeader
        title="Mi catálogo"
        subtitle={`${activeCount} activos · ${plan.productLimit === null ? 'sin límite en tu plan' : `límite de tu plan: ${plan.productLimit}`}`}
        back={false}
        action={
          atLimit ? null : (
            <Link to="/proveedor/catalogo/nuevo" className="btn btn-primary btn-sm">
              <Plus size={18} /> Agregar
            </Link>
          )
        }
      />
      {atLimit && (
        <div className="notice warn">
          <p className="t-body-sm">
            Llegaste al límite de productos de tu plan. <Link to="/proveedor/plan" className="link">Mejora tu plan</Link> para publicar más.
          </p>
        </div>
      )}
      {catalog.length === 0 && (
        <EmptyState
          icon={ShoppingBasket}
          title="Tu catálogo está vacío"
          text="Agrega tu primer producto con su foto, sus opciones y precios."
          action={
            <Link to="/proveedor/catalogo/nuevo" className="btn btn-primary">
              <Plus size={18} /> Agregar producto
            </Link>
          }
        />
      )}
      {catalog.length > 0 && (
      <div className="card list-card">
        {catalog.map((p) => (
          <div key={p.id} className="list-row catalog-row">
            <Img src={p.image} alt="" />
            <Link to={`/proveedor/catalogo/${p.id}`} className="list-row-main">
              <strong className="t-label-lg">{p.name}</strong>
              <span className="t-body-sm muted">
                {p.optionName}:{' '}
                {p.variants.map((v) => `${v.label} ${money(v.price)}${v.oldPrice ? ` (antes ${money(v.oldPrice)})` : ''}`).join(' · ')}
              </span>
            </Link>
            <Switch
              checked={p.active}
              onChange={async (active) => {
                const r = await setProductActive(p.id, active);
                if (r.error) showToast({ text: r.error });
              }}
              label={<span className="sr-only">{p.active ? 'Activo' : 'Oculto'}</span>}
            />
          </div>
        ))}
      </div>
      )}
      <p className="t-body-sm muted">Los productos ocultos no aparecen para los compradores, pero no se borran.</p>
    </div>
  );
}

const emptyProduct = () => ({
  id: `p-nuevo-${Date.now()}`,
  name: '',
  description: '',
  image: null,
  optionName: 'Presentación',
  variants: [{ id: 'v1', label: '', price: '', oldPrice: '' }],
  active: true,
});

export function ProviderProductEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { catalog, saveProduct, uploadImage } = useProvider();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useApp();
  const isNew = id === 'nuevo';
  const existing = catalog.find((p) => p.id === id);
  const [draft, setDraft] = useState(() =>
    isNew ? emptyProduct() : existing && { ...existing, variants: existing.variants.map((v) => ({ ...v, oldPrice: v.oldPrice ?? '' })) },
  );
  if (!draft) return <Navigate to="/proveedor/catalogo" replace />;

  const setVariant = (i, changes) => setDraft({ ...draft, variants: draft.variants.map((v, j) => (j === i ? { ...v, ...changes } : v)) });
  // El precio anterior es opcional; si se pone, tiene que ser mayor que el precio actual (así lo exige también la base).
  const badPromo = (v) => v.oldPrice !== '' && v.oldPrice != null && Number(v.oldPrice) <= Number(v.price);
  const valid =
    draft.name.trim() && draft.optionName.trim() && draft.variants.every((v) => v.label.trim() && Number(v.price) > 0 && !badPromo(v));

  const save = async (e) => {
    e.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    setError(null);
    const r = await saveProduct(draft);
    setSaving(false);
    if (r.error) {
      setError(r.error);
      return;
    }
    showToast({ text: isNew ? 'Producto publicado' : 'Cambios guardados' });
    navigate('/proveedor/catalogo');
  };

  return (
    <form className="page" onSubmit={save}>
      <PageHeader title={isNew ? 'Nuevo producto' : 'Editar producto'} />
      <div className="checkout-layout">
        <div className="stack">
          <section className="card form-grid">
            <Field label="Nombre" hint="Ej.: Bandeja de pulpa de res">
              <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required />
            </Field>
            <Field label="Descripción">
              <textarea className="input" rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </Field>
          </section>

          <section className="card form-grid">
            <div>
              <h2 className="t-headline-sm">Opciones y precios</h2>
              <p className="t-body-sm muted">
                Cada opción tiene un precio cerrado. No hay venta por peso variable: publica presentaciones como “500 g” o “1 kg”.
              </p>
              <p className="t-body-sm muted">
                Para ponerlo en oferta, escribe el precio de antes: el producto aparece en las promociones del día con su descuento.
              </p>
            </div>
            <Field label="Nombre de la opción" hint="Ej.: Presentación, Tipo de corte, Talla">
              <input className="input" value={draft.optionName} onChange={(e) => setDraft({ ...draft, optionName: e.target.value })} required />
            </Field>
            <div className="variant-list">
              {draft.variants.map((v, i) => (
                <div key={v.id} className="variant-row">
                  <input className="input" placeholder="Ej.: 500 g" value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} aria-label={`Opción ${i + 1}`} />
                  <div className="input-money">
                    <span>$</span>
                    <input
                      className="input"
                      inputMode="numeric"
                      placeholder="Precio"
                      value={v.price}
                      onChange={(e) => setVariant(i, { price: e.target.value.replace(/\D/g, '') })}
                      aria-label={`Precio de la opción ${i + 1}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setDraft({ ...draft, variants: draft.variants.filter((_, j) => j !== i) })}
                    disabled={draft.variants.length === 1}
                    aria-label="Quitar opción"
                  >
                    <Trash2 size={18} />
                  </button>
                  <span className="variant-old-label t-body-sm muted">Precio antes (solo si está en oferta)</span>
                  <div className="input-money">
                    <span>$</span>
                    <input
                      className={`input ${badPromo(v) ? 'input-error' : ''}`}
                      inputMode="numeric"
                      placeholder="Opcional"
                      value={v.oldPrice ?? ''}
                      onChange={(e) => setVariant(i, { oldPrice: e.target.value.replace(/\D/g, '') })}
                      aria-label={`Precio antes de la oferta, opción ${i + 1}`}
                      aria-invalid={badPromo(v)}
                    />
                  </div>
                  {badPromo(v) && (
                    <p className="variant-old-error form-error t-body-sm" role="alert">
                      El precio antes tiene que ser mayor que el precio de ahora.
                    </p>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setDraft({ ...draft, variants: [...draft.variants, { id: `v${Date.now()}`, label: '', price: '', oldPrice: '' }] })}
            >
              <Plus size={16} /> Agregar opción
            </button>
          </section>
        </div>

        <aside className="stack">
          <section className="card form-grid">
            <span className="t-label-lg">Foto</span>
            <PhotoPicker
              value={draft.image}
              onFile={async (file) => {
                const r = await uploadImage(file, 'productos');
                if (r.error) showToast({ text: r.error });
                else setDraft((d) => ({ ...d, image: r.url }));
              }}
            />
            <Switch checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} label={draft.active ? 'Visible para compradores' : 'Oculto'} />
          </section>
          {error && (
            <p className="form-error t-body-sm" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={!valid || saving}>
            {saving ? <Loader2 size={18} className="spin" /> : isNew ? 'Publicar producto' : 'Guardar cambios'}
          </button>
        </aside>
      </div>
    </form>
  );
}
