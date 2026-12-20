import { useEffect, useState } from 'react';
import { BarChart3, FlaskConical, Info, LayoutDashboard, RefreshCw, Scale, ShieldCheck, Trees } from 'lucide-react';
import { AirProvider, useAir } from './hooks/useAir.jsx';
import { HAS_API } from './services/api.js';
import { Spinner } from './components/ui.jsx';
import Overview from './pages/Overview.jsx';
import Compare from './pages/Compare.jsx';
import Trust from './pages/Trust.jsx';
import Planner from './pages/Planner.jsx';
import History from './pages/History.jsx';
import About from './pages/About.jsx';

const PAGES = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, el: Overview },
  { id: 'compare', label: 'Compare locations', icon: Scale, el: Compare },
  { id: 'trust', label: 'Trust analysis', icon: ShieldCheck, el: Trust },
  { id: 'planner', label: 'Activity planner', icon: Trees, el: Planner },
  { id: 'history', label: 'History', icon: BarChart3, el: History },
  { id: 'about', label: 'About', icon: Info, el: About }
];

function useHash() {
  const read = () => { const [p, q] = window.location.hash.replace('#/', '').split('?'); return { page: PAGES.some((x) => x.id === p) ? p : 'overview', param: new URLSearchParams(q).get('loc') }; };
  const [h, setH] = useState(read);
  useEffect(() => { const f = () => setH(read()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return h;
}
export const go = (page, loc) => { window.location.hash = `#/${page}${loc ? `?loc=${loc}` : ''}`; };

function Shell() {
  const { page, param } = useHash();
  const { mode, setMode, refresh, loading } = useAir();
  const Current = PAGES.find((p) => p.id === page);
  useEffect(() => { document.title = `${Current.label} – AirWindow`; window.scrollTo(0, 0); }, [page]);

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#10b981" /><rect x="7.5" y="7.5" width="17" height="17" rx="3" fill="none" stroke="#04221a" strokeWidth="2.2" /><path d="M16 7.5v17M7.5 16h17" stroke="#04221a" strokeWidth="2.2" /></svg>
          <b>AirWindow</b>
        </div>
        <nav className="nav" aria-label="Main">
          {PAGES.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#/${id}`} aria-current={id === page ? 'page' : undefined}><Icon size={19} /><span>{label}</span></a>
          ))}
        </nav>
        <div className="rail-foot"><strong>Don’t just check the air.</strong><br />Check whether the data deserves your trust.</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1>{Current.label}</h1>
          <div className="top-actions">
            <div className="seg" role="group" aria-label="Data source">
              <button aria-pressed={mode === 'live'} onClick={() => setMode('live')} title={HAS_API ? 'Real data via the AWS backend' : 'Set VITE_API_URL to use the AWS backend'}>Live AWS</button>
              <button aria-pressed={mode === 'demo'} onClick={() => setMode('demo')}><FlaskConical size={14} style={{ verticalAlign: -2, marginRight: 5 }} />Demo sample</button>
            </div>
            <button className="btn primary" onClick={refresh} disabled={loading}>{loading ? <Spinner /> : <RefreshCw size={16} />}Refresh</button>
          </div>
        </header>
        <main className="content"><Current.el param={param} /></main>
      </div>
    </div>
  );
}

export default function App() { return <AirProvider><Shell /></AirProvider>; }
