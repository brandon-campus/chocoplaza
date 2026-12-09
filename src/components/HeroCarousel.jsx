import { useEffect, useRef, useState } from 'react';

const INTERVAL_MS = 6000;
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Fotos de la portada: pasan solas con fundido y un zoom lento; puntos para elegir y deslizar con el dedo.
 * Se pausa con el cursor encima, con la pestaña oculta y si el sistema pide menos movimiento.
 * `children` es el contenido que va encima (saludo y buscador).
 */
export default function HeroCarousel({ slides, children }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const count = slides.length;
  const current = count ? index % count : 0;

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return undefined;
    const t = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => clearInterval(t);
  }, [count, paused, current]);

  const go = (i) => setIndex(((i % count) + count) % count);
  const slide = slides[current];
  const meta = [slide?.title, slide?.credit && `Foto: ${slide.credit}`].filter(Boolean).join(' · ');

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null || count < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="hero-slides" aria-hidden="true">
        {slides.map((s, i) => (
          <img
            key={s.id}
            src={s.image_url}
            alt=""
            className={`hero-img hero-slide ${i === current ? 'is-active' : ''}`}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        ))}
      </div>
      {children}
      {(count > 1 || meta) && (
        <div className="hero-meta">
          {meta && <span className="hero-caption t-label-sm">{meta}</span>}
          {count > 1 && (
            <div className="hero-dots" role="group" aria-label="Fotos de la portada">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className={i === current ? 'is-active' : ''}
                  aria-label={`Ver foto ${i + 1} de ${count}`}
                  aria-current={i === current ? 'true' : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
