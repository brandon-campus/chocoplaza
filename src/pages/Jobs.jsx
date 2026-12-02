import { useEffect, useState } from 'react';
import { Briefcase, Clock, Crown, Lock } from 'lucide-react';
import { jobs as demoJobs } from '../data/mock';
import { DEMO_MODE, supabase } from '../lib/supabase';
import { useCatalog } from '../state/Catalog';
import { useApp } from '../state/AppState';
import { useStartChat } from '../state/useStartChat';
import { PageHeader, PageLoader } from '../components/ui';
import { usePrivatePage } from '../lib/seo';

const daysAgo = (iso) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d === 0 ? 'Hoy' : d === 1 ? 'Hace 1 día' : `Hace ${d} días`;
};

export default function Jobs() {
  usePrivatePage('Ofertas de empleo en Quibdó');
  const { pro, setPro, isRealUser } = useApp();
  const { getBusiness } = useCatalog();
  const [startChat, opening] = useStartChat();
  const useDemoData = DEMO_MODE && !isRealUser;
  const [realJobs, setRealJobs] = useState(null);

  // Vacantes reales: la política RLS solo las devuelve a usuarios con PRO activo
  useEffect(() => {
    if (useDemoData) return;
    supabase
      .from('job_posts')
      .select('id, title, job_type, pay, description, created_at, businesses(slug)')
      .eq('status', 'activa')
      .order('created_at', { ascending: false })
      .then(({ data }) =>
        setRealJobs(
          (data ?? []).map((j) => ({
            id: j.id,
            businessId: j.businesses?.slug,
            title: j.title,
            type: j.job_type,
            pay: j.pay,
            description: j.description,
            posted: daysAgo(j.created_at),
          })),
        ),
      );
  }, [useDemoData]);

  const jobs = useDemoData ? demoJobs : realJobs;

  const apply = (job) =>
    startChat(job.businessId, `Hola, vi la vacante de ${job.title} en Choco Plaza y me interesa. ¿Cómo puedo postularme?`);

  return (
    <div className="page">
      <PageHeader title="Ofertas de empleo" subtitle="Vacantes publicadas por los negocios de Choco Plaza" />

      {!pro && (
        <section className="card pro-gate">
          <span className="pro-gate-icon">
            <Lock size={24} />
          </span>
          <h2 className="t-headline-sm">Las ofertas de empleo son para usuarios PRO</h2>
          <p className="t-body-md muted">
            Con Choco Plaza PRO ves las vacantes de los negocios de Quibdó, además de descuentos exclusivos y prioridad en horas de
            mucha demanda.
          </p>
          {useDemoData ? (
            <button className="btn btn-primary" onClick={() => setPro(true)}>
              <Crown size={18} /> Hazte PRO (demo)
            </button>
          ) : (
            <button className="btn btn-ghost" disabled>
              <Crown size={18} /> PRO disponible pronto
            </button>
          )}
        </section>
      )}

      {pro && jobs === null && <PageLoader />}
      {pro && jobs?.length === 0 && <p className="card t-body-md muted">Por ahora no hay vacantes abiertas.</p>}

      {(pro || useDemoData) && jobs?.length > 0 && (
        <div className={`stack ${pro ? '' : 'locked'}`} aria-hidden={!pro}>
          {jobs.map((job) => {
            const b = getBusiness(job.businessId);
            return (
              <article key={job.id} className="card job-card">
                <div className="job-head">
                  <span className="job-icon">
                    <Briefcase size={20} />
                  </span>
                  <div>
                    <h3 className="t-label-lg">{job.title}</h3>
                    {b && (
                      <p className="t-body-sm muted">
                        {b.name} · {b.zone}
                      </p>
                    )}
                  </div>
                </div>
                <p className="t-body-md">{job.description}</p>
                <div className="job-meta t-body-sm">
                  <span className="tag">{job.type}</span>
                  {job.pay && <span className="tag">{job.pay}</span>}
                  <span className="muted">
                    <Clock size={13} /> {job.posted}
                  </span>
                </div>
                {pro && (
                  <button className="btn btn-secondary btn-sm" onClick={() => apply(job)} disabled={opening}>
                    Me interesa
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
