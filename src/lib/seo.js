import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * SEO por página. index.html trae las etiquetas por defecto (las que leen WhatsApp, Facebook y X,
 * que no ejecutan JavaScript); este hook las actualiza al navegar para Google, que sí lo ejecuta.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://choco-plaza.vercel.app').replace(/\/$/, '');
export const SITE_NAME = 'Choco Plaza';
const DEFAULT_DESCRIPTION =
  'Choco Plaza es el marketplace de Quibdó: pide a domicilio en carnicerías, restaurantes y tiendas, reserva hotel y contacta profesionales del Chocó, todo en una sola app.';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setJsonLd(data) {
  const id = 'seo-page-jsonld';
  document.getElementById(id)?.remove();
  if (!data) return;
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.id = id;
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
}

const clip = (text, max = 160) => {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

/**
 * @param {{ title?: string, description?: string, image?: string, noindex?: boolean, jsonLd?: object | null }} meta
 *   title sin el nombre del sitio (se agrega solo). Las páginas privadas van con noindex.
 */
export function useSeo({ title, description, image, noindex = false, jsonLd = null } = {}) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME}: los negocios de Quibdó en una sola app`;
  const desc = clip(description || DEFAULT_DESCRIPTION);
  const img = image || DEFAULT_IMAGE;
  const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setCanonical(url);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', img);
    setJsonLd(ld ? JSON.parse(ld) : null);
  }, [fullTitle, desc, img, url, noindex, ld]);
}

/** Página privada (cuenta, carrito, paneles): título propio y fuera de los buscadores. */
export const usePrivatePage = (title) => useSeo({ title, noindex: true });
