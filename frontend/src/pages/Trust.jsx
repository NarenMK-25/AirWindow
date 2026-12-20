import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAir } from '../hooks/useAir.jsx';
import { Loading, ErrorState, SourceBanner, TrustPill, TrustBar } from '../components/ui.jsx';
import TrustLens, { LensLegend, RING_COLORS } from '../components/TrustLens.jsx';
import { simulate } from '../utils/trust.js';
import { fmtAge } from '../utils/format.js';

const COMP = [
  ['freshness', 'Freshness', '40%', 'How recent the observation is. Full marks within 1 hour; falls to 40 at 4 hours and 0 at 12 hours.'],
  ['geographic', 'Geographic relevance', '35%', 'Distance from the ground to the data point. Full marks within 2 km; 40 at 25 km; 0 at 75 km.'],
  ['completeness', 'Completeness', '25%', 'Share of the five fields present: PM2.5, PM10, US AQI, NO₂ and ozone.']
];

export default function Trust({ param }) {
  const { data, loading, error, refresh, mode, setMode } = useAir();
  const [id, setId] = useState(param);
  const [sim, setSim] = useState({ age: 30, distance: 2, present: 5 });
  useEffect(() => { if (param) setId(param); }, [param]);
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refresh} onDemo={mode === 'live' ? () => setMode('demo') : undefined} />;
  const e = data.locations.find((l) => l.id === id) || data.locations[0];
  const t = e.trust;
  const s = simulate(sim);

  return (
    <>
      <SourceBanner data={data} mode={mode} />
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 18 }}>
          <div><h2>{e.name}</h2><p className="sub" style={{ marginBottom: 0 }}>Why this reading earns the confidence it does.</p></div>
          <select aria-label="Choose location" value={e.id} onChange={(ev) => setId(ev.target.value)}>{data.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        </div>
        <div className="trust-top">
          <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
            <TrustLens components={t.components} score={t.score} category={t.category.key} size={210} />
            <TrustPill trust={t} />
          </div>
          <div className="stack">
            <div className="formula">Trust = <em>0.40</em> × {Math.round(t.components.freshness.score)} + <em>0.35</em> × {Math.round(t.components.geographic.score)} + <em>0.25</em> × {Math.round(t.components.completeness.score)} = <em>{t.score}</em></div>
            <LensLegend />
            <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>{t.notice} Confidence bands (80–100 high, 50–79 moderate, 0–49 low) are defined by this project, not by any environmental authority.</p>
          </div>
        </div>
      </section>

      <section className="grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        {COMP.map(([k, label, w, text]) => (
          <div className="comp card" key={k} style={{ padding: 18 }}>
            <header><span style={{ fontWeight: 600 }}>{label} <span className="pill">{w}</span></span><b style={{ color: RING_COLORS[k] }}>{t.components[k].contribution}</b></header>
            <TrustBar score={t.components[k].score} category={t.components[k].score >= 80 ? 'high' : t.components[k].score >= 50 ? 'moderate' : 'low'} />
            <div className="meta">Component score {t.components[k].score}/100 · contributes {t.components[k].contribution} of 100 points · loses {t.components[k].pointsLost}</div>
            <div className="meta">{text}</div>
          </div>
        ))}
      </section>

      <section className="grid2">
        <div className="card">
          <h2>Reasons for score reduction</h2>
          <p className="sub">Observation {fmtAge(e.ageMinutes)} old · data point {e.distanceKm} km away</p>
          <ul className="reasons">{t.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
          <div className="alerts" style={{ marginTop: 16 }}>
            {t.warnings.length ? t.warnings.map((w) => <div key={w.code} className="alert warning"><AlertTriangle size={17} /><span>{w.message}</span></div>)
              : <div className="alert"><CheckCircle2 size={17} color="#10b981" /><span>No stale-data, distance or completeness warnings.</span></div>}
          </div>
        </div>
        <div className="card">
          <h2>Trust simulator</h2>
          <p className="sub">Drag the sliders to see how each factor moves the score. Uses the same formula as the backend.</p>
          <div className="slider"><label htmlFor="age">Observation age <b>{fmtAge(sim.age)}</b></label><input id="age" type="range" min="0" max="800" step="10" value={sim.age} onChange={(ev) => setSim({ ...sim, age: +ev.target.value })} /></div>
          <div className="slider"><label htmlFor="dist">Distance to data point <b>{sim.distance} km</b></label><input id="dist" type="range" min="0" max="80" step="1" value={sim.distance} onChange={(ev) => setSim({ ...sim, distance: +ev.target.value })} /></div>
          <div className="slider"><label htmlFor="pres">Fields available <b>{sim.present} of 5</b></label><input id="pres" type="range" min="0" max="5" step="1" value={sim.present} onChange={(ev) => setSim({ ...sim, present: +ev.target.value })} /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <TrustLens components={s.components} score={s.score} category={s.category} size={110} />
            <div><b style={{ fontFamily: 'var(--display)', fontSize: 22 }}>{s.score}</b> <span className="sub">{s.category} confidence</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
