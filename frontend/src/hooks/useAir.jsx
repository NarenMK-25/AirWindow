import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFor, HAS_API } from '../services/api.js';

const Ctx = createContext(null);
export const useAir = () => useContext(Ctx);

export function AirProvider({ children }) {
  const [mode, setModeState] = useState(() => sessionStorage.getItem('aw-mode') || (HAS_API ? 'live' : 'demo'));
  const [state, setState] = useState({ loading: true, error: null, data: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await apiFor(mode).dashboard();
      setState({ loading: false, error: null, data });
    } catch (e) {
      setState({ loading: false, error: e.message, data: null });
    }
  }, [mode]);

  useEffect(() => { load(); }, [load]);

  const setMode = (m) => { try { sessionStorage.setItem('aw-mode', m); } catch { /* storage may be unavailable */ } setModeState(m); };
  const value = useMemo(() => ({ ...state, mode, setMode, refresh: load, api: apiFor(mode) }), [state, mode, load]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Small async helper for page-level requests (planner, history). */
export function useRequest(fn, deps) {
  const [s, setS] = useState({ loading: true, error: null, data: null });
  useEffect(() => {
    let alive = true;
    setS((p) => ({ ...p, loading: true, error: null }));
    fn().then((data) => alive && setS({ loading: false, error: null, data })).catch((e) => alive && setS({ loading: false, error: e.message, data: null }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return s;
}
