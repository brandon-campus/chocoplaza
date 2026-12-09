// "Apariencia y contenido": el admin cambia el logo, los textos de la app, el anuncio general y las fotos de portada.
// Lo que se guarda llega en vivo a la app (site_settings y hero_slides están en Supabase Realtime).
import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  GripVertical,
  ImagePlus,
  Images,
  Loader2,
  Megaphone,
  Palette,
  RotateCcw,
  Search,
  Store,
  Trash2,
  Type,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadSiteImage } from '../../lib/storage';
import { useApp } from '../../state/AppState';
import { useAuth } from '../../auth/AuthProvider';
import { useSite } from '../../state/SiteContent';
import { DEFAULT_CONTENT, DEFAULT_SLIDES, announcementIsLive, mergeContent } from '../../state/siteDefaults';
import HeroCarousel from '../../components/HeroCarousel';
import { PageHeader } from '../../components/ui';
import PhotoPicker from '../PhotoPicker';
import { Field, Switch } from '../shared';
import { fmtDate } from './adminShared';

const TEXT_GROUPS = [
  {
    title: 'Portada del inicio',
    items: [
      { key: 'heroKicker', label: 'Línea de arriba', max: 40 },
      { key: 'heroSubtitle', label: 'Subtítulo de bienvenida', max: 140, long: true, hint: 'Va debajo del saludo "¡Buenos días, nombre!".' },
      { key: 'searchPlaceholder', label: 'Ejemplo dentro del buscador', max: 50 },
    ],
  },
  {
    title: 'Asistente Choco',
    items: [
      { key: 'chocoGreeting', label: 'Saludo', max: 220, long: true, hint: 'La app antepone "Hola, nombre." automáticamente.' },
      { key: 'chocoInvite', label: 'Invitación a ingresar o crear cuenta', max: 260, long: true, hint: 'Lo ve quien abre a Choco sin haber ingresado.' },
    ],
  },
  {
    title: 'Banners del inicio',
    items: [
      { key: 'bannerJobsTitle', label: 'Empleos: título', max: 50 },
      { key: 'bannerJobsText', label: 'Empleos: texto', max: 120, long: true },
      { key: 'bannerSellTitle', label: 'Vender en la app: título', max: 50 },
      { key: 'bannerSellText', label: 'Vender en la app: texto', max: 160, long: true },
    ],
  },
];

const validLink = (url) => !url || url.startsWith('/') || /^https:\/\/\S+$/.test(url);

/** Guarda solo lo que difiere de los valores por defecto: si mañana cambia un texto por defecto, se aplica. */
function toStored(value) {
  const texts = Object.fromEntries(Object.entries(value.texts).filter(([k, v]) => v.trim() && v !== DEFAULT_CONTENT.texts[k]));
  return { brand: value.brand, texts, announcement: value.announcement };
}

export function RealAdminAppearance() {
  const { saved, reload } = useSite();
  const { showToast } = useApp();
  const { profile } = useAuth();
  const { hash } = useLocation();
  const base = mergeContent(saved);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [slides, setSlides] = useState(null);
  const value = draft ?? base;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(base);

  const set = (section, key, v) => setDraft((d) => {
    const cur = d ?? base;
    return { ...cur, [section]: { ...cur[section], [key]: v } };
  });

  // Los accesos rápidos del resumen llevan a una sección (#portada, #textos, #anuncio)
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  // Aviso del navegador si se cierra la pestaña con cambios sin guardar
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = async () => {
    const a = value.announcement;
    if (!value.brand.name.trim()) return showToast({ text: 'La app necesita un nombre.' });
    if (!validLink(a.linkUrl)) return showToast({ text: 'El enlace del anuncio debe empezar con / (una pantalla de la app) o con https://' });
    if (a.startsAt && a.endsAt && a.endsAt < a.startsAt) return showToast({ text: 'La fecha de fin del anuncio es anterior a la de inicio.' });
    if (a.enabled && !a.text.trim()) return showToast({ text: 'Escribe el texto del anuncio o apágalo.' });
    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .update({ content: toStored(value), updated_at: new Date().toISOString(), updated_by: profile.id })
      .eq('id', true);
    setSaving(false);
    if (error) return showToast({ text: 'No pudimos guardar los cambios. Intenta de nuevo.' });
    await reload();
    setDraft(null);
    showToast({ text: 'Listo: los cambios ya se ven en la app' });
  };

  const previewSlides = slides?.filter((s) => s.is_active).length ? slides.filter((s) => s.is_active) : DEFAULT_SLIDES;

  return (
    <div className="page appearance-page">
      <PageHeader
        title="Apariencia y contenido"
        subtitle="Lo que cambies aquí se ve en la app de todos al guardar, sin publicar una versión nueva."
        back={false}
      />
      <nav className="chips no-bleed appearance-jump" aria-label="Secciones">
        <a className="chip" href="#marca"><Palette size={14} /> Marca</a>
        <a className="chip" href="#portada"><Images size={14} /> Fotos de portada</a>
        <a className="chip" href="#textos"><Type size={14} /> Textos</a>
        <a className="chip" href="#anuncio"><Megaphone size={14} /> Anuncio</a>
      </nav>

      <div className="appearance-layout">
        <div className="stack">
          <BrandSection value={value} set={set} />
          <SlidesSection slides={slides} setSlides={setSlides} />
          <TextsSection value={value} set={set} />
          <AnnouncementSection value={value} set={set} />
        </div>
        <aside className="appearance-preview">
          <PhonePreview value={value} slides={previewSlides} />
          <p className="t-body-sm muted">Vista previa con tus cambios, antes de guardar. Las fotos de portada se guardan al subirlas.</p>
        </aside>
      </div>

      {dirty && (
        <div className="save-bar" role="region" aria-label="Cambios sin guardar">
          <span className="t-label-lg">Tienes cambios sin guardar</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setDraft(null)} disabled={saving}>
            Descartar
          </button>
          <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>
            {saving ? <Loader2 size={16} className="spin" /> : null} Guardar cambios
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function BrandSection({ value, set }) {
  const { showToast } = useApp();
  const b = value.brand;

  const onLogo = async (file) => {
    const r = await uploadSiteImage(file, 'logo');
    if (r.error) return showToast({ text: r.error });
    set('brand', 'logoUrl', r.url);
  };

  return (
    <section className="card appearance-section" id="marca">
      <h2 className="t-headline-sm card-title">
        <Palette size={18} /> Marca
      </h2>
      <div className="brand-row">
        <div className="logo-picker">
          <PhotoPicker value={b.logoUrl ?? '/logo-mark.svg'} onFile={onLogo} label="Subir logo" changeLabel="Cambiar logo" />
          {b.logoUrl && (
            <button className="btn btn-ghost btn-sm" onClick={() => set('brand', 'logoUrl', null)}>
              <RotateCcw size={14} /> Logo original
            </button>
          )}
        </div>
        <div className="stack">
          <Field label="Nombre de la app">
            <input className="input" value={b.name} maxLength={30} onChange={(e) => set('brand', 'name', e.target.value)} />
          </Field>
          <Field label="Eslogan" hint="Aparece debajo del logo al ingresar y al crear cuenta.">
            <input className="input" value={b.tagline} maxLength={60} onChange={(e) => set('brand', 'tagline', e.target.value)} />
          </Field>
        </div>
      </div>
      <p className="t-body-sm muted">
        Usa un PNG cuadrado con fondo transparente, de al menos 512 × 512 px. Se ve en la barra superior, al ingresar, en los paneles y en la
        pestaña del navegador. El ícono de la app instalada en el celular se cambia con una versión nueva.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------

function SlidesSection({ slides, setSlides }) {
  const { showToast } = useApp();
  const { reload: reloadSite } = useSite();
  const [uploading, setUploading] = useState(0);
  const [dragId, setDragId] = useState(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('hero_slides').select('*').order('sort').order('created_at');
    if (error) showToast({ text: 'No pudimos cargar las fotos de portada.' });
    setSlides(data ?? []);
  }, [setSlides, showToast]);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    load();
  }, [load]);

  const done = async () => {
    await load();
    reloadSite();
  };

  const add = async (e) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    if (!files.length) return;
    setUploading(files.length);
    let sort = Math.max(-1, ...(slides ?? []).map((s) => s.sort));
    for (const file of files) {
      const up = await uploadSiteImage(file, 'portada', { shrink: true });
      if (up.error) {
        showToast({ text: up.error });
      } else {
        sort += 1;
        const { error } = await supabase.from('hero_slides').insert({ image_url: up.url, sort });
        if (error) showToast({ text: 'No pudimos guardar la foto.' });
      }
      setUploading((n) => n - 1);
    }
    await done();
    showToast({ text: files.length > 1 ? 'Fotos agregadas a la portada' : 'Foto agregada a la portada' });
  };

  const patch = async (id, changes, okText) => {
    setSlides((list) => list.map((s) => (s.id === id ? { ...s, ...changes } : s)));
    const { error } = await supabase.from('hero_slides').update(changes).eq('id', id);
    if (error) showToast({ text: 'No pudimos guardar el cambio.' });
    else if (okText) showToast({ text: okText });
    await done();
  };

  const remove = async (s) => {
    if (!window.confirm('¿Quitar esta foto de la portada?')) return;
    const { error } = await supabase.from('hero_slides').delete().eq('id', s.id);
    if (error) return showToast({ text: 'No pudimos quitar la foto.' });
    // También se borra el archivo, si es de la carpeta de la plataforma
    const path = s.image_url.split('/object/public/media/')[1];
    if (path?.startsWith('site/')) await supabase.storage.from('media').remove([decodeURIComponent(path)]);
    showToast({ text: 'Foto quitada' });
    await done();
  };

  /** Guarda el orden nuevo: cada foto toma la posición de la lista. */
  const reorder = async (list) => {
    setSlides(list);
    const changed = list.map((s, i) => ({ s, i })).filter(({ s, i }) => s.sort !== i);
    const results = await Promise.all(changed.map(({ s, i }) => supabase.from('hero_slides').update({ sort: i }).eq('id', s.id)));
    if (results.some((r) => r.error)) showToast({ text: 'No pudimos guardar el orden.' });
    await done();
  };

  const move = (from, to) => {
    if (to < 0 || to >= slides.length || from === to) return;
    const list = [...slides];
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    reorder(list);
  };

  const active = slides?.filter((s) => s.is_active).length ?? 0;

  return (
    <section className="card appearance-section" id="portada">
      <div className="section-bar">
        <h2 className="t-headline-sm card-title">
          <Images size={18} /> Fotos de portada
        </h2>
        <label className={`btn btn-primary btn-sm ${uploading ? 'is-busy' : ''}`}>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={add} disabled={uploading > 0} />
          {uploading ? <Loader2 size={16} className="spin" /> : <ImagePlus size={16} />}
          {uploading ? `Subiendo ${uploading}…` : 'Subir fotos'}
        </label>
      </div>
      <p className="t-body-sm muted">
        Fotos horizontales de Quibdó y el Chocó: el Atrato, el malecón, la catedral, mercados, su gente. Pasan solas cada 6 segundos.
        Arrastra para ordenarlas. Las fotos grandes se achican solas para que carguen rápido.
      </p>

      {slides === null ? (
        <Loader2 size={24} className="spin" aria-label="Cargando" />
      ) : slides.length === 0 ? (
        <div className="notice">
          <Images size={18} />
          <p className="t-body-sm">Todavía no cargaste fotos. Mientras tanto la portada muestra 5 fotos de la región que vienen con la app.</p>
        </div>
      ) : (
        <>
          {active === 0 && (
            <div className="notice warn">
              <p className="t-body-sm">Todas las fotos están apagadas: la portada muestra las fotos que vienen con la app.</p>
            </div>
          )}
          <ol className="slide-list">
            {slides.map((s, i) => (
              <li
                key={s.id}
                className={`slide-row ${dragId === s.id ? 'is-dragging' : ''} ${s.is_active ? '' : 'is-off'}`}
                draggable
                onDragStart={(e) => {
                  setDragId(s.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = slides.findIndex((x) => x.id === dragId);
                  setDragId(null);
                  if (from >= 0) move(from, i);
                }}
                onDragEnd={() => setDragId(null)}
              >
                <GripVertical size={18} className="slide-grip" aria-hidden="true" />
                <img src={s.image_url} alt="" className="slide-thumb" />
                <div className="slide-fields">
                  <SlideInput label="Texto sobre la foto" placeholder="Malecón de Quibdó" value={s.title} onSave={(v) => patch(s.id, { title: v || null })} />
                  <SlideInput label="Crédito del fotógrafo" placeholder="Nombre de quien tomó la foto" value={s.credit} onSave={(v) => patch(s.id, { credit: v || null })} />
                </div>
                <div className="slide-actions">
                  <Switch checked={s.is_active} onChange={(on) => patch(s.id, { is_active: on }, on ? 'Foto visible en la portada' : 'Foto oculta')} label={s.is_active ? 'Visible' : 'Oculta'} />
                  <div className="slide-buttons">
                    <button className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Subir en el orden">
                      <ArrowUp size={16} />
                    </button>
                    <button className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === slides.length - 1} aria-label="Bajar en el orden">
                      <ArrowDown size={16} />
                    </button>
                    <button className="icon-btn icon-danger" onClick={() => remove(s)} aria-label="Quitar foto">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

/** Campo que guarda al salir de él (o con Enter), solo si cambió. */
function SlideInput({ label, placeholder, value, onSave }) {
  const [text, setText] = useState(value ?? '');
  const commit = () => {
    const clean = text.trim();
    if (clean !== (value ?? '')) onSave(clean);
  };
  return (
    <input
      className="input input-sm"
      aria-label={label}
      placeholder={placeholder}
      value={text}
      maxLength={80}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

// ---------------------------------------------------------------------------

function TextsSection({ value, set }) {
  return (
    <section className="card appearance-section" id="textos">
      <h2 className="t-headline-sm card-title">
        <Type size={18} /> Textos de la app
      </h2>
      {TEXT_GROUPS.map((g) => (
        <fieldset key={g.title} className="text-group">
          <legend className="t-label-lg">{g.title}</legend>
          {g.items.map(({ key, label, max, long, hint }) => {
            const v = value.texts[key];
            const isDefault = v === DEFAULT_CONTENT.texts[key];
            const Input = long ? 'textarea' : 'input';
            return (
              <div key={key} className="text-field">
                <Field label={label} hint={hint}>
                  <Input className="input" rows={long ? 2 : undefined} value={v} maxLength={max} onChange={(e) => set('texts', key, e.target.value)} />
                </Field>
                <div className="text-field-foot">
                  <span className="t-body-sm muted tnum">
                    {v.length}/{max}
                  </span>
                  {!isDefault && (
                    <button className="link-btn t-body-sm" onClick={() => set('texts', key, DEFAULT_CONTENT.texts[key])}>
                      <RotateCcw size={12} /> Restaurar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </fieldset>
      ))}
    </section>
  );
}

// ---------------------------------------------------------------------------

function AnnouncementSection({ value, set }) {
  const a = value.announcement;
  const [now] = useState(() => Date.now());
  const live = announcementIsLive(a, now);
  const status = !a.enabled
    ? 'Apagado'
    : live
      ? 'Se está mostrando ahora'
      : a.startsAt && now < new Date(`${a.startsAt}T00:00:00`).getTime()
        ? `Programado desde el ${fmtDate(`${a.startsAt}T12:00:00`)}`
        : a.text.trim()
          ? 'Terminó (la fecha de fin ya pasó)'
          : 'Falta el texto';

  return (
    <section className="card appearance-section" id="anuncio">
      <div className="section-bar">
        <h2 className="t-headline-sm card-title">
          <Megaphone size={18} /> Anuncio general
        </h2>
        <Switch checked={a.enabled} onChange={(on) => set('announcement', 'enabled', on)} label={a.enabled ? 'Activo' : 'Apagado'} />
      </div>
      <p className="t-body-sm muted">
        Una barra arriba de toda la app para avisos y promociones. Quien la cierre no la vuelve a ver en esa visita. Estado:{' '}
        <strong className={live ? 'text-ok' : ''}>{status}</strong>
      </p>
      <Field label="Texto">
        <input
          className="input"
          value={a.text}
          maxLength={140}
          placeholder="Envío gratis este fin de semana en restaurantes"
          onChange={(e) => set('announcement', 'text', e.target.value)}
        />
      </Field>
      <div className="form-two">
        <Field label="Enlace (opcional)" hint="Una pantalla de la app, como /empleos, o un enlace https://">
          <input
            className={`input ${validLink(a.linkUrl) ? '' : 'input-error'}`}
            value={a.linkUrl}
            placeholder="/categoria/restaurantes"
            onChange={(e) => set('announcement', 'linkUrl', e.target.value.trim())}
          />
        </Field>
        <Field label="Texto del enlace">
          <input className="input" value={a.linkLabel} maxLength={24} placeholder="Ver más" onChange={(e) => set('announcement', 'linkLabel', e.target.value)} />
        </Field>
        <Field label="Desde (opcional)">
          <input className="input" type="date" value={a.startsAt} onChange={(e) => set('announcement', 'startsAt', e.target.value)} />
        </Field>
        <Field label="Hasta (opcional)">
          <input className="input" type="date" value={a.endsAt} onChange={(e) => set('announcement', 'endsAt', e.target.value)} />
        </Field>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

/** Celular con la portada de la app tal como quedaría con los cambios del borrador. */
function PhonePreview({ value, slides }) {
  const { brand, texts, announcement: a } = value;
  return (
    <div className="phone-preview" aria-label="Vista previa en celular">
      <div className="phone-screen">
        <div className="pv-topbar">
          <span className="logo-mark" style={brand.logoUrl ? { backgroundImage: `url("${brand.logoUrl}")` } : undefined} aria-hidden="true" />
          <strong>{brand.name || 'Sin nombre'}</strong>
        </div>
        {a.enabled && a.text.trim() && (
          <div className="announcement-bar pv-announcement">
            <Megaphone size={12} aria-hidden="true" />
            <span className="announcement-text">{a.text}</span>
            {a.linkUrl && <u>{a.linkLabel || 'Ver más'}</u>}
          </div>
        )}
        <HeroCarousel slides={slides}>
          <div className="hero-overlay">
            <p className="t-label-md hero-kicker">{texts.heroKicker}</p>
            <h1 className="t-headline-xl">¡Buenos días, Ana!</h1>
            <p className="t-body-lg">{texts.heroSubtitle}</p>
            <div className="hero-search">
              <Search size={16} />
              <span className="pv-placeholder">{texts.searchPlaceholder}</span>
            </div>
          </div>
        </HeroCarousel>
        <div className="pv-banners">
          <div className="banner banner-jobs">
            <span className="banner-icon">
              <Briefcase size={18} />
            </span>
            <span className="banner-text">
              <strong className="t-label-lg">{texts.bannerJobsTitle}</strong>
              <span className="t-body-sm">{texts.bannerJobsText}</span>
            </span>
          </div>
          <div className="banner banner-sell">
            <span className="banner-icon">
              <Store size={18} />
            </span>
            <span className="banner-text">
              <strong className="t-label-lg">{texts.bannerSellTitle}</strong>
              <span className="t-body-sm">{texts.bannerSellText}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
