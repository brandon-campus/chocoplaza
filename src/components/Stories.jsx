import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../lib/supabase';
import { Img } from './ui';

const STORY_MS = 5000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StoriesRow({ stories }) {
  const { getBusiness } = useCatalog();
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <>
      <div className="stories-row">
        {stories.map((story, i) => {
          const business = getBusiness(story.businessId);
          return (
            <button key={story.id} className="story-bubble" onClick={() => setOpenIndex(i)} aria-label={`Ver historia de ${business.name}`}>
              <span className="story-ring">
                <Img src={story.image} alt="" />
              </span>
              <span className="t-label-md clamp-2">{business.name}</span>
            </button>
          );
        })}
      </div>
      {openIndex !== null && <StoryViewer stories={stories} startIndex={openIndex} onClose={() => setOpenIndex(null)} />}
    </>
  );
}

export function StoryViewer({ stories, startIndex = 0, onClose }) {
  const { getBusiness } = useCatalog();
  const { profile } = useAuth();
  const [index, setIndex] = useState(startIndex);
  const navigate = useNavigate();
  const story = stories[index];
  const business = getBusiness(story.businessId);

  const next = useCallback(() => {
    if (index < stories.length - 1) setIndex(index + 1);
    else onClose();
  }, [index, stories.length, onClose]);
  const prev = () => setIndex(Math.max(0, index - 1));

  useEffect(() => {
    const t = setTimeout(next, STORY_MS);
    return () => clearTimeout(t);
  }, [next]);

  // Registra la vista para el contador del negocio: una por comprador y por historia.
  // Las historias de la demo no tienen uuid y no se registran.
  const viewerId = profile?.role === 'comprador' ? profile.id : null;
  useEffect(() => {
    if (!viewerId || !UUID.test(story.id)) return;
    supabase
      .from('story_views')
      .upsert({ story_id: story.id, viewer_id: viewerId }, { onConflict: 'story_id,viewer_id', ignoreDuplicates: true })
      .then(() => {});
  }, [story.id, viewerId]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, onClose]);

  return (
    <div className="story-viewer" role="dialog" aria-modal="true" aria-label={`Historia de ${business.name}`}>
      <div className="story-frame">
        <div className="story-progress">
          {stories.map((s, i) => (
            <span key={s.id} className="story-progress-track">
              <span
                className={`story-progress-fill ${i < index ? 'done' : ''} ${i === index ? 'active' : ''}`}
                style={i === index ? { animationDuration: `${STORY_MS}ms` } : undefined}
                key={i === index ? `active-${index}` : s.id}
              />
            </span>
          ))}
        </div>
        <div className="story-top">
          <div>
            <strong className="t-label-lg">{business.name}</strong>
            <span className="t-body-sm"> · {story.time}</span>
          </div>
          <button className="icon-btn on-dark" onClick={onClose} aria-label="Cerrar historia">
            <X size={22} />
          </button>
        </div>
        <Img src={story.image} alt={story.caption} className="story-image" />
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
    </div>
  );
}
