/**
 * Capa de interacción de toda la app, sin dependencias:
 * - Onda (ripple) y vibración corta al tocar botones, chips y tarjetas.
 * - Aparición suave de tarjetas y secciones al hacer scroll, escalonada.
 * - Estado de scroll en <html> (data-scrolled y --scroll-y) para la barra superior y el parallax del inicio.
 * Todo se apaga si el sistema pide reducir el movimiento.
 */

const RIPPLE = '.btn, .chip, .icon-btn, .side-link, .bottom-link, .category-card, .banner, .option, .send-btn, .side-choco, .topbar-login, .assistant-card';
const REVEAL = [
  '.page > section',
  '.page > .card',
  '.category-card',
  '.business-card',
  '.product-card',
  '.banner',
  '.order-card',
  '.conversation-row',
  '.stat-tile',
  '.panel-section',
].join(',');

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Vibración muy corta (solo Android; iOS la ignora). */
export function haptic(pattern = 8) {
  if (reduced()) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* sin soporte */
  }
}

function ripple(e) {
  const el = e.target.closest?.(RIPPLE);
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  if (el.matches('.btn-primary, .choco-fab, .send-btn')) haptic(8);
  if (reduced()) return;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const wave = document.createElement('span');
  wave.className = 'ripple';
  wave.style.width = wave.style.height = `${size}px`;
  wave.style.left = `${e.clientX - rect.left - size / 2}px`;
  wave.style.top = `${e.clientY - rect.top - size / 2}px`;
  if (!el.classList.contains('has-ripple')) {
    // Solo se posiciona si no lo estaba (los botones sobre imágenes ya son absolutos)
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('has-ripple');
  }
  el.appendChild(wave);
  wave.addEventListener('animationend', () => wave.remove(), { once: true });
}

function trackScroll() {
  const root = document.documentElement;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    root.style.setProperty('--scroll-y', `${Math.min(y, 800)}px`);
    root.toggleAttribute('data-scrolled', y > 8);
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

function revealOnScroll() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      // Las que entran juntas aparecen en cascada
      entries
        .filter((en) => en.isIntersecting)
        .forEach((en, i) => {
          const el = en.target;
          const delay = Math.min(i, 8) * 55;
          el.style.setProperty('--reveal-delay', `${delay}ms`);
          el.classList.add('is-visible');
          io.unobserve(el);
          // Al terminar se quitan las marcas para que vuelvan el rebote y la elevación propios del elemento
          setTimeout(() => {
            el.removeAttribute('data-reveal');
            el.classList.remove('is-visible');
            el.style.removeProperty('--reveal-delay');
          }, delay + 800);
        });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
  );
  const scan = (root) => {
    const nodes = root.matches?.(REVEAL) ? [root] : [];
    root.querySelectorAll?.(REVEAL).forEach((n) => nodes.push(n));
    nodes.forEach((n) => {
      if (n.dataset.revealed) return;
      n.dataset.revealed = '1';
      n.setAttribute('data-reveal', '');
      io.observe(n);
    });
  };
  scan(document.body);
  new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n)))).observe(document.body, {
    childList: true,
    subtree: true,
  });
}

let started = false;
export function initInteractions() {
  if (started || typeof window === 'undefined') return;
  started = true;
  document.addEventListener('pointerdown', ripple, { passive: true });
  trackScroll();
  if (!reduced()) {
    document.documentElement.classList.add('motion');
    revealOnScroll();
  }
}
