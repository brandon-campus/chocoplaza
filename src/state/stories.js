import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../lib/supabase';

/**
 * Historias agrupadas por negocio y registro de cuáles ya vio cada persona.
 * Lo visto se guarda en el dispositivo, por cuenta. Para los compradores se suma lo guardado en `story_views`,
 * así el anillo también coincide en otro teléfono.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEEP_MS = 48 * 3600 * 1000; // las historias duran 24 h: lo más viejo ya no hace falta
const storageKey = (viewerId) => `historias-vistas:${viewerId}`;

/** Un grupo por negocio, en el orden en que llegan; dentro de cada uno, de la más vieja a la más nueva. */
export function groupStories(stories) {
  const groups = new Map();
  for (const story of stories) {
    if (!groups.has(story.businessId)) groups.set(story.businessId, { businessId: story.businessId, stories: [] });
    groups.get(story.businessId).stories.push(story);
  }
  return [...groups.values()].map((g) => ({
    ...g,
    stories: [...g.stories].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '')),
  }));
}

export const unseenCount = (group, seen) => group.stories.filter((s) => !seen.has(s.id)).length;
/** Por dónde empezar: la primera sin ver, o la primera si ya se vieron todas. */
export const firstUnseen = (group, seen) => Math.max(0, group.stories.findIndex((s) => !seen.has(s.id)));

const seenByViewer = new Map(); // cuenta → Map(id de historia → cuándo se vio)
const listeners = new Set();
const remoteLoaded = new Set();

function getSeen(viewerId) {
  if (!seenByViewer.has(viewerId)) {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey(viewerId))) ?? {};
    } catch {
      /* sin almacenamiento o dato dañado: se empieza de cero */
    }
    seenByViewer.set(viewerId, new Map(Object.entries(saved).filter(([, at]) => Date.now() - at < KEEP_MS)));
  }
  return seenByViewer.get(viewerId);
}

function addSeen(viewerId, ids) {
  const current = getSeen(viewerId);
  const fresh = ids.filter((id) => !current.has(id));
  if (!fresh.length) return;
  const next = new Map([...current, ...fresh.map((id) => [id, Date.now()])]);
  seenByViewer.set(viewerId, next);
  try {
    localStorage.setItem(storageKey(viewerId), JSON.stringify(Object.fromEntries(next)));
  } catch {
    /* sin almacenamiento: vale hasta cerrar la app */
  }
  listeners.forEach((l) => l());
}

async function loadRemote(buyerId) {
  if (remoteLoaded.has(buyerId)) return;
  remoteLoaded.add(buyerId);
  const { data, error } = await supabase
    .from('story_views')
    .select('story_id')
    .eq('viewer_id', buyerId)
    .gt('viewed_at', new Date(Date.now() - KEEP_MS).toISOString());
  if (error) remoteLoaded.delete(buyerId);
  else addSeen(buyerId, data.map((v) => v.story_id));
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSeenStories() {
  const { profile } = useAuth();
  const viewerId = profile?.id ?? 'sin-cuenta';
  const buyerId = profile?.role === 'comprador' ? profile.id : null;
  const seen = useSyncExternalStore(subscribe, () => getSeen(viewerId));

  useEffect(() => {
    if (buyerId) loadRemote(buyerId);
  }, [buyerId]);

  const markSeen = useCallback(
    (storyId) => {
      addSeen(viewerId, [storyId]);
      // Contador del negocio: una vista por comprador y por historia. Las de la demo no tienen uuid y no se registran.
      if (!buyerId || !UUID.test(storyId)) return;
      supabase
        .from('story_views')
        .upsert({ story_id: storyId, viewer_id: buyerId }, { onConflict: 'story_id,viewer_id', ignoreDuplicates: true })
        .then(() => {});
    },
    [viewerId, buyerId],
  );
  return { seen, markSeen };
}
