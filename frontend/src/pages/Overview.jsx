import { Activity, AlertTriangle, Clock, Gauge, Info, MapPinned, ShieldCheck, Wind } from 'lucide-react';
import { useAir } from '../hooks/useAir.jsx';
import { Loading, ErrorState, SourceBanner, VerdictPill, Empty } from '../components/ui.jsx';
import LocationPane from '../components/LocationPane.jsx';
import TrustLens, { LensLegend } from '../components/TrustLens.jsx';
import { fmtTime, n } from '../utils/format.js';
import { go } from '../App.jsx';

const ICON = { critical: AlertTriangle, warning: AlertTriangle, info: Info };

export default function Overview() {
  const { data, loading, error, refresh, mode, setMode } = useAir();
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refresh} onDemo={mode === 'live' ? () => setMode('demo') : undefined} />;
  if (!data?.locations?.length) return <Empty title="No locations returned">The API responded but has no observations yet. Press Refresh to retrieve them again.</Empty>;

  const { summary: s, alerts, locations, recommendation: r } = data;
  const best = r?.preferred && locations.find((l) => l.id === r.preferred.id);
  const lensSrc = best || [...locations].sort((a, b) => b.trust.score - a.trust.score)[0];
  const fog = Math.max(0, (100 - (s.meanTrust ?? 0)) / 100);

  return (
    <>
      <SourceBanner data={data} mode={mode} />
      <section className="hero" style={{ '--frost': fog.toFixed(2), '--frost-blur': `${(fog * 1.5).toFixed(1)}px` }} aria-label="Headline recommendation">
        <div className="frost" />
        <div>
          <span className="pill">Cricket practice · right now</span>
          <h2>{r?.status === 'ok' ? r.preferred.name : 'Not enough trustworthy data'}</h2>
          <p>{r?.headline}</p>
          <div className="hero-meta">
            {best && <VerdictPill verdict={r.preferred.verdict} />}
            {best && <span className="pill">AQI {best.aqi} · trust {Math.round(best.trust.score)}</span>}
            <span className="pill">Network confidence: {s.dataQuality}</span>
          </div>
          <div className="hero-meta"><button className="btn" onClick={() => go('planner')}>Open the planner</button></div>
        </div>
        <div className="hero-lens">
          <TrustLens components={lensSrc.trust.components} score={lensSrc.trust.score} category={lensSrc.trust.category.key} size={190} dark />
          <LensLegend />
        </div>
      </section>

      <section className="kpis" aria-label="Key figures">
        <div className="kpi"><span><Gauge size={15} />Average AQI</span><b>{n(s.meanAqi)}</b><small>range {s.minAqi ?? '—'}–{s.maxAqi ?? '—'} across {s.locationCount} grounds</small></div>
        <div className="kpi"><span><Wind size={15} />PM2.5</span><b>{n(s.meanPm25, 1)}</b><small>µg/m³ average</small></div>
        <div className="kpi"><span><Wind size={15} />PM10</span><b>{n(s.meanPm10, 1)}</b><small>µg/m³ average</small></div>
        <div className="kpi"><span><MapPinned size={15} />Data points</span><b>{s.modelGridPoints}</b><small>model grid cells · {s.physicalStations} physical stations</small></div>
        <div className="kpi"><span><Clock size={15} />Latest observation</span><b style={{ fontSize: 19, paddingTop: 7 }}>{fmtTime(s.latestObservation)}</b><small>{s.staleCount} stale · {s.lowTrustCount} low-trust</small></div>
        <div className="kpi"><span><ShieldCheck size={15} />Data quality</span><b style={{ fontSize: 19, paddingTop: 7 }}>{s.dataQuality}</b><small>mean trust {n(s.meanTrust, 1)} · source {s.dataStatus}</small></div>
      </section>

      {s.failures?.length > 0 && <div className="banner error" role="alert"><AlertTriangle size={18} /><div>{s.failures.length} location(s) could not be retrieved: {s.failures.map((f) => f.name).join(', ')}.</div></div>}

      <section className="card">
        <h2>Explainable alerts</h2>
        <p className="sub">Written from the actual scoring results, so each one points at a real cause.</p>
        {alerts.length ? (
          <div className="alerts">{alerts.map((a, i) => { const I = ICON[a.severity] || Info; return <div key={i} className={`alert ${a.severity}`}><I size={17} /><span>{a.message}</span></div>; })}</div>
        ) : <p>No warnings: every observation is recent, close and complete.</p>}
      </section>

      <section>
        <h2 style={{ margin: '4px 0 14px', fontSize: 18 }}>Every ground at a glance</h2>
        <div className="panes">{locations.map((l) => <LocationPane key={l.id} e={l} onOpen={(id) => go('trust', id)} />)}</div>
        <p className="sub" style={{ marginTop: 14, color: 'var(--muted)' }}><Activity size={14} style={{ verticalAlign: -2 }} /> Foggier glass means lower trust. A high trust score never means the air is clean – it only means the reading is dependable.</p>
      </section>
    </>
  );
}
