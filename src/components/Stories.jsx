import { useEffect, useEffectEvent, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { firstUnseen, groupStories, unseenCount, useSeenStories } from '../state/stories';
import { Img } from './ui';

const STORY_MS = 5000;

/** Un círculo por negocio. El anillo de color indica que quedan historias sin ver. */
export function StoriesRow({ stories }) {
  const { getBusiness } = useCatalog();
  const { seen } = useSeenStories();
  // Se guarda el orden del momento en que se abrió: al ir viendo historias la fila se reordena por detrás
  const [open, setOpen] = useState(null);
  const groups = groupStories(stories)
    .map((g) => ({ ...g, unseen: unseenCount(g, seen) }))
    .sort((a, b) => Number(b.unseen > 0) - Number(a.unseen > 0));
  return (
    <>
      <div className="stories-row">
        {groups.map((group, i) => {
          const business = getBusiness(group.businessId);
          return (
            <button
              key={group.businessId}
              className="story-bubble"
              onClick={() => setOpen({ groups, start: i })}
              aria-label={`Ver historias de ${business.name}, ${group.unseen ? `${group.unseen} sin ver` : 'ya vistas'}`}
            >
              <span className={`story-ring ${group.unseen ? '' : 'is-seen'}`}>
                <Img src={business.cover} alt="" />
              </span>
              <span className="t-label-md clamp-2">{business.name}</span>
            </button>
          );
        })}
      </div>
      {open && <StoryViewer groups={open.groups} startGroup={open.start} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Muestra las historias de un negocio una tras otra; al terminar sigue con el próximo grupo, si hay. */
export function StoryViewer({ groups, startGroup = 0, onClose }) {
  const { getBusiness } = useCatalog();
  const { seen, markSeen } = useSeenStories();
  const [{ g, s }, setPosition] = useState(() => ({ g: startGroup, s: firstUnseen(groups[startGroup], seen) }));
  const navigate = useNavigate();
  const { stories, businessId } = groups[g];
  const story = stories[s];
  const business = getBusiness(businessId);

  const next = () => {
    if (s < stories.length - 1) setPosition({ g, s: s + 1 });
    else if (g < groups.length - 1) setPosition({ g: g + 1, s: firstUnseen(groups[g + 1], seen) });
    else onClose();
  };
  const prev = () => {
    if (s > 0) setPosition({ g, s: s - 1 });
    else if (g > 0) setPosition({ g: g - 1, s: groups[g - 1].stories.length - 1 });
  };

  // El tiempo depende solo de la historia en pantalla: otros cambios no lo reinician
  const onTimeout = useEffectEvent(next);
  useEffect(() => {
    const t = setTimeout(() => onTimeout(), STORY_MS);
    return () => clearTimeout(t);
  }, [story.id]);

  useEffect(() => {
    markSeen(story.id);
  }, [story.id, markSeen]);

  const onKey = useEffectEvent((e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });
  useEffect(() => {
    const listener = (e) => onKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  // Va directo en body: dentro de la página, las animaciones de entrada lo encierran y no cubre la pantalla
  return createPortal(
    <div className="story-viewer" role="dialog" aria-modal="true" aria-label={`Historias de ${business.name}`}>
      <div className="story-frame">
        <div className="story-progress">
          {stories.map((item, i) => (
            <span key={item.id} className="story-progress-track">
              <span
                key={i === s ? 'active' : 'idle'}
                className={`story-progress-fill ${i < s ? 'done' : ''} ${i === s ? 'active' : ''}`}
                style={i === s ? { animationDuration: `${STORY_MS}ms` } : undefined}
              />
            </span>
          ))}
        </div>
        <div className="story-top">
          <div className="story-author">
            <span className="story-author-photo">
              <Img key={businessId} src={business.cover} alt="" />
            </span>
            <div>
              <strong className="t-label-lg">{business.name}</strong>
              <span className="t-body-sm"> · {story.time}</span>
            </div>
          </div>
          <button className="icon-btn on-dark" onClick={onClose} aria-label="Cerrar historias">
            <X size={22} />
          </button>
        </div>
        <Img key={story.id} src={story.image} alt={story.caption} className="story-image" />
        <button className="story-tap left" onClick={prev} aria-label="Historia anterior" />
        <button className="story-tap right" onClick={next} aria-label="Historia siguiente" />
        <div className="story-bottom">
          <p className="t-body-lg">{story.caption}</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              onClose();
              navigate(`/negocio/${business.id}`);
            }}
          >
            Ver negocio
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
