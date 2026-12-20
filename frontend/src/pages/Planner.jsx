import { useState } from 'react';
import { CalendarClock, Footprints, Info, ShieldAlert, Trophy, Zap } from 'lucide-react';
import { useAir, useRequest } from '../hooks/useAir.jsx';
import { Loading, ErrorState, SourceBanner, VerdictPill, TrustBar } from '../components/ui.jsx';
import { fmtDayHour, fmtHour } from '../utils/format.js';

const ACTS = [['cricket', 'Cricket practice', Trophy], ['running', 'Running', Zap], ['walking', 'Walking', Footprints], ['outdoor_sports', 'Outdoor sports', Trophy]];

export default function Planner() {
  const { api, mode, setMode } = useAir();
  const [act, setAct] = useState('cricket');
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useRequest(() => api.recommendations(act), [act, mode, tick]);
  const r = data?.recommendation;

  return (
    <>
      <SourceBanner data={data || { source: {} }} mode={mode} />
      <div className="chooser" role="group" aria-label="Choose an activity">
        {ACTS.map(([k, label, Icon]) => <button key={k} className="choice" aria-pressed={act === k} onClick={() => setAct(k)}><Icon size={20} />{label}</button>)}
      </div>
      {loading && <Loading text="Comparing grounds for this activity…" />}
      {error && <ErrorState message={error} onRetry={() => setTick((x) => x + 1)} onDemo={mode === 'live' ? () => setMode('demo') : undefined} />}
      {r && !loading && (
        <>
          <section className={`verdict-card ${r.status}`}>
            <span className="pill" style={{ background: 'rgba(255,255,255,.12)', color: '#dcebff' }}>{r.activityLabel}</span>
            <h2 style={{ marginTop: 12 }}>{r.headline}</h2>
            {r.preferred && <div className="hero-meta"><VerdictPill verdict={r.preferred.verdict} /><span className="pill" style={{ background: 'rgba(255,255,255,.12)', color: '#dcebff' }}>AQI {r.preferred.aqi}</span><span className="pill" style={{ background: 'rgba(255,255,255,.12)', color: '#dcebff' }}>{r.preferred.confidence} · {Math.round(r.preferred.trust)}</span></div>}
            <div className="window">
              <CalendarClock size={26} />
              {r.window
                ? <div><b>{fmtDayHour(r.window.start)} – {fmtHour(r.window.end)}</b><div style={{ color: '#b8cdea', fontSize: 13.5 }}>Peak AQI {r.window.maxAqi} in this 3-hour block. {r.window.basis}</div></div>
                : <div><b>No activity window suggested</b><div style={{ color: '#b8cdea', fontSize: 13.5 }}>{r.windowNote || 'Insufficient evidence to suggest a window.'} AirWindow does not invent forecasts.</div></div>}
            </div>
          </section>

          <section className="grid2">
            <div className="card">
              <h2>Why this recommendation</h2>
              <p className="sub">Generated from the scoring results.</p>
              <ul className="reasons">{r.reasoning.map((x, i) => <li key={i}>{x}</li>)}</ul>
              <p className="sub" style={{ marginTop: 14, marginBottom: 0 }}><Info size={14} style={{ verticalAlign: -2 }} /> Ranking = air score × (0.5 + 0.5 × trust ÷ 100). Grounds with trust below 50 are excluded. Thresholds for {r.activityLabel.toLowerCase()}: suitable ≤ AQI {r.thresholds.good}, caution ≤ {r.thresholds.caution}.</p>
            </div>
            <div className="card">
              <h2>Locations ranked by evidence</h2>
              <p className="sub">Current conditions compared across every ground.</p>
              <div className="stack">
                {r.ranked.map((x, i) => (
                  <div key={x.id} style={{ display: 'grid', gap: 6, opacity: x.eligible ? 1 : 0.6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><b>{i + 1}. {x.name}</b><VerdictPill verdict={x.verdict} /></div>
                    <TrustBar score={x.trust} category={x.trust >= 80 ? 'high' : x.trust >= 50 ? 'moderate' : 'low'} />
                    <small style={{ color: 'var(--muted)' }}>AQI {x.aqi} · trust {Math.round(x.trust)} · {x.confidence}{x.eligible ? '' : ' · excluded (trust < 50)'}</small>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <h2><ShieldAlert size={18} style={{ verticalAlign: -3 }} /> Caution notices</h2>
            <ul className="reasons" style={{ marginTop: 10 }}>{r.cautions.map((c, i) => <li key={i}>{c}</li>)}</ul>
          </section>
        </>
      )}
    </>
  );
}
