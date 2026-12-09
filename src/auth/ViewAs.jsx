import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthProvider';

/**
 * "Ver como": el administrador abre el panel de un negocio o de un domiciliario tal como lo ve esa persona,
 * en solo lectura. Se guarda en sessionStorage para sobrevivir a una recarga, y solo tiene efecto con cuenta admin.
 *
 * viewAs = { kind: 'negocio', id: <business id>, name } | { kind: 'domiciliario', id: <profile id>, name }
 */
const KEY = 'chocoplaza.viewAs';
export const READ_ONLY_TEXT = 'Modo solo lectura: el administrador no puede hacer cambios en nombre de este actor.';

/**
 * @typedef {{ kind: 'negocio' | 'domiciliario', id: string, name: string }} ViewAsTarget
 * @type {import('react').Context<{ viewAs: ViewAsTarget | null, active: boolean, start: (t: ViewAsTarget) => void, stop: () => void }>}
 */
const ViewAsContext = createContext({ viewAs: null, active: false, start: () => {}, stop: () => {} });

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function ViewAsProvider({ children }) {
  const { profile } = useAuth();
  const [stored, setStored] = useState(load);

  const start = useCallback((next) => {
    sessionStorage.setItem(KEY, JSON.stringify(next));
    setStored(next);
  }, []);
  const stop = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setStored(null);
  }, []);

  const value = useMemo(() => {
    const viewAs = profile?.role === 'admin' ? stored : null;
    return { viewAs, active: Boolean(viewAs), start, stop };
  }, [profile?.role, stored, start, stop]);

  return <ViewAsContext.Provider value={value}>{children}</ViewAsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useViewAs = () => useContext(ViewAsContext);

/** true si el admin está viendo el panel de este tipo de actor. */
// eslint-disable-next-line react-refresh/only-export-components
export function useViewingAs(kind) {
  const { viewAs } = useViewAs();
  return viewAs?.kind === kind ? viewAs : null;
}
