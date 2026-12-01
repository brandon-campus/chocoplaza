import { useState } from 'react';
import { Briefcase, Clock, Eye, Loader2, Plus, Trash2, Users } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { Img, PageHeader } from '../../components/ui';
import PhotoPicker from '../PhotoPicker';
import { Field } from '../shared';
import { useProvider } from './ProviderRoot';

export function ProviderStories() {
  const { stories, publishStory, removeStory, isReal } = useProvider();
  const { showToast } = useApp();
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [publishing, setPublishing] = useState(false);

  const publish = async (e) => {
    e.preventDefault();
    if (isReal && !file) return;
    setPublishing(true);
    const r = await publishStory({ file, caption: caption.trim() });
    setPublishing(false);
    if (r.error) {
      showToast({ text: r.error });
      return;
    }
    setCaption('');
    setFile(null);
    setPreview(null);
    showToast({ text: 'Historia publicada. Se borra sola en 24 horas.' });
  };

  return (
    <div className="page">
      <PageHeader title="Historias de 24 horas" subtitle="Muestra tu día a día. Aparecen en el inicio y en tu perfil." back={false} />
      <form className="card form-grid" onSubmit={publish}>
        <PhotoPicker
          value={preview}
          label="Toma o sube una foto"
          onFile={(f) => {
            setFile(f);
            setPreview(URL.createObjectURL(f));
          }}
        />
        <Field label="Texto (opcional)" hint="Ej.: Llegó carne fresca esta mañana">
          <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={80} />
        </Field>
        <button className="btn btn-primary" disabled={publishing || (isReal && !file)}>
          {publishing ? <Loader2 size={18} className="spin" /> : 'Publicar historia'}
        </button>
      </form>

      <section>
        <h2 className="t-headline-sm">Activas</h2>
        <div className="card list-card">
          {stories.map((s) => (
            <div key={s.id} className="list-row">
              {s.image ? <Img src={s.image} alt="" className="story-thumb" /> : <span className="story-thumb" aria-hidden="true" />}
              <span className="list-row-main">
                <strong className="t-label-lg">{s.caption}</strong>
                <span className="t-body-sm muted meta-line">
                  <span>
                    <Eye size={13} /> {s.views} vistas
                  </span>
                  <span>
                    <Clock size={13} /> Se borra en {s.expiresIn}
                  </span>
                </span>
              </span>
              <button
                className="icon-btn"
                onClick={async () => {
                  const r = await removeStory(s.id);
                  if (r.error) showToast({ text: r.error });
                }}
                aria-label="Borrar historia"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          {stories.length === 0 && <p className="list-row t-body-sm muted">No tienes historias activas.</p>}
        </div>
      </section>
    </div>
  );
}

export function ProviderJobs() {
  const { jobs, addJob, closeJob } = useProvider();
  const { showToast } = useApp();
  const [form, setForm] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    const r = await addJob(form);
    if (r.error) {
      showToast({ text: r.error });
      return;
    }
    setForm(null);
    showToast({ text: 'Vacante publicada. La ven los usuarios PRO.' });
  };

  return (
    <div className="page">
      <PageHeader
        title="Ofertas laborales"
        subtitle="Tus vacantes las ven los usuarios PRO de Choco Plaza"
        back={false}
        action={
          !form && (
            <button className="btn btn-primary btn-sm" onClick={() => setForm({ title: '', type: 'Tiempo completo', pay: '', description: '' })}>
              <Plus size={18} /> Publicar
            </button>
          )
        }
      />

      {form && (
        <form className="card form-grid" onSubmit={save}>
          <Field label="Cargo">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <Field label="Tipo">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option>Tiempo completo</option>
              <option>Medio tiempo</option>
              <option>Por días</option>
            </select>
          </Field>
          <Field label="Pago" hint="Ej.: $1.423.500 / mes">
            <input className="input" value={form.pay} onChange={(e) => setForm({ ...form, pay: e.target.value })} />
          </Field>
          <Field label="Descripción">
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>
              Cancelar
            </button>
            <button className="btn btn-primary" disabled={!form.title.trim()}>
              Publicar vacante
            </button>
          </div>
        </form>
      )}

      {jobs.length === 0 && !form && <p className="card t-body-md muted">Aún no publicaste vacantes.</p>}
      <div className="stack">
        {jobs.map((j) => (
          <article key={j.id} className="card job-card">
            <div className="job-head">
              <span className="job-icon">
                <Briefcase size={20} />
              </span>
              <div>
                <h3 className="t-label-lg">{j.title}</h3>
                <p className="t-body-sm muted">
                  {j.type}
                  {j.pay && ` · ${j.pay}`}
                </p>
              </div>
            </div>
            <div className="job-meta t-body-sm">
              <span className={`tag ${j.status === 'activa' ? 'tag-ok' : ''}`}>{j.status === 'activa' ? 'Activa' : 'Cerrada'}</span>
              <span className="muted">
                <Users size={13} /> {j.interested} interesados por chat
              </span>
            </div>
            {j.status === 'activa' && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={async () => {
                  const r = await closeJob(j.id);
                  if (r.error) showToast({ text: r.error });
                }}
              >
                Cerrar vacante
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
