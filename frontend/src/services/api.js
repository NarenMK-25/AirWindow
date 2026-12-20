import demo from '../assets/demo.json';

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const HAS_API = Boolean(API_URL);

async function get(path, params = {}) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  let res;
  try {
    res = await fetch(`${API_URL}${path}${qs ? `?${qs}` : ''}`);
  } catch {
    throw new Error(`Could not reach the AirWindow API at ${API_URL || 'this origin'}. Check VITE_API_URL and your connection.`);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message || `API returned HTTP ${res.status}.`);
  return body;
}

const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 350));

const live = {
  dashboard: () => get('/api/dashboard'),
  recommendations: (activity) => get('/api/recommendations', { activity }),
  history: (location, hours) => get('/api/history', { location, hours }),
  health: () => get('/api/health')
};

// Synthetic sample for previewing the UI without AWS. Clearly labelled everywhere it appears.
const sample = {
  dashboard: () => wait({ generatedAt: demo.generatedAt, dataMode: 'demonstration', source: demo.source, ...demo.dashboard }),
  recommendations: (a) => wait({ generatedAt: demo.generatedAt, dataMode: 'demonstration', source: demo.source, recommendation: demo.recommendations[a] }),
  history: (id, hours) => wait({ generatedAt: demo.generatedAt, dataMode: 'demonstration', source: demo.source, ...demo.history[id], hours }),
  health: () => wait({ status: 'demo', database: { store: 'none (demonstration sample)' } })
};

export const apiFor = (mode) => (mode === 'live' ? live : sample);
