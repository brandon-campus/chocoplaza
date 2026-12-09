// Marca, textos, anuncio y fotos de portada que el admin edita desde "Apariencia y contenido".
// Lo que no esté guardado en Supabase usa los valores por defecto de abajo, así la app nunca queda vacía.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, DEMO_MODE } from '../lib/supabase';
import { DEFAULT_CONTENT, DEFAULT_SLIDES, mergeContent } from './siteDefaults';

const SiteContext = createContext({ content: DEFAULT_CONTENT, saved: {}, slides: DEFAULT_SLIDES, customSlides: false, reload: () => {} });

// eslint-disable-next-line react-refresh/only-export-components
export const useSite = () => useContext(SiteContext);

export function SiteContentProvider({ children }) {
  const [state, setState] = useState({ saved: {}, slides: [] });

  const reload = useCallback(async () => {
    if (DEMO_MODE) return;
    const [settings, slides] = await Promise.all([
      supabase.from('site_settings').select('content').maybeSingle(),
      supabase.from('hero_slides').select('id, image_url, title, credit, sort, is_active').eq('is_active', true).order('sort').order('created_at'),
    ]);
    setState({ saved: settings.data?.content ?? {}, slides: slides.data ?? [] });
  }, []);

  useEffect(() => {
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    reload();
    if (DEMO_MODE) return undefined;
    // Lo que cambia el admin llega en vivo a quien tenga la app abierta
    const channel = supabase
      .channel('site-content')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hero_slides' }, reload)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [reload]);

  const content = mergeContent(state.saved);
  const customSlides = state.slides.length > 0;

  // El ícono de la pestaña sigue al logo cargado por el admin
  const logoUrl = content.brand.logoUrl;
  useEffect(() => {
    if (!logoUrl) return;
    const link = document.querySelector('link[rel="icon"]');
    if (!link) return;
    const previous = link.href;
    link.href = logoUrl;
    return () => {
      link.href = previous;
    };
  }, [logoUrl]);

  return (
    <SiteContext.Provider value={{ content, saved: state.saved, slides: customSlides ? state.slides : DEFAULT_SLIDES, customSlides, reload }}>
      {children}
    </SiteContext.Provider>
  );
}

/** Logo de la app: el que cargó el admin o el de siempre. */
export function BrandMark({ className = '' }) {
  const { content } = useSite();
  const url = content.brand.logoUrl;
  return (
    <span
      className={`logo-mark ${className}`}
      style={url ? { backgroundImage: `url("${url.replace(/"/g, '%22')}")` } : undefined}
      aria-hidden="true"
    />
  );
}

export function BrandName() {
  return <span className="logo-text">{useSite().content.brand.name}</span>;
}
