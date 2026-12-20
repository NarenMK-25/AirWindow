import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAir } from '../hooks/useAir.jsx';
import { Loading, ErrorState, SourceBanner, StatusPill, TrustBar, TrustPill } from '../components/ui.jsx';
import { fmtAge, fmtTime, n } from '../utils/format.js';

export default function Compare() {
  const { data, loading, error, refresh, mode, setMode } = useAir();
  const [sort, setSort] = useState('aqi');
  const rows = useMemo(() => {
    if (!data) return [];
    const c = [...data.locations];
    return sort === 'trust' ? c.sort((a, b) => b.trust.score - a.trust.score) : c.sort((a, b) => (a.aqi ?? 1e9) - (b.aqi ?? 1e9));
  }, [data, sort]);
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refresh} onDemo={mode === 'live' ? () => setMode('demo') : undefined} />;
  const chart = rows.map((r) => ({ name: r.name.replace(/^Demo Ground /, '').split(' – ')[0].split(' ').slice(0, 2).join(' '), AQI: r.aqi, 'Trust score': Math.round(r.trust.score) }));

  return (
    <>
      <SourceBanner data={data} mode={mode} />
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div><h2>Side-by-side comparison</h2><p className="sub" style={{ marginBottom: 0 }}>The lowest AQI is not always the best evidence. Sort by either.</p></div>
          <div className="seg" role="group" aria-label="Sort by">
            <button aria-pressed={sort === 'aqi'} onClick={() => setSort('aqi')}>Cleanest AQI first</button>
            <button aria-pressed={sort === 'trust'} onClick={() => setSort('trust')}>Most trusted first</button>
          </div>
        </div>
        <div className="tablewrap" style={{ marginTop: 14 }}>
          <table>
            <thead><tr><th>Location</th><th>Coordinates</th><th>AQI</th><th>PM2.5</th><th>PM10</th><th>Grid distance</th><th>Observation age</th><th>Source status</th><th>Trust</th><th>Confidence</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="name">{r.name}<small>{r.kind}</small></td>
                  <td>{r.lat.toFixed(3)}, {r.lng.toFixed(3)}</td>
                  <td><b style={{ color: r.aqiCategory.color }}>{r.aqi ?? '—'}</b></td>
                  <td>{n(r.pm25, 1)}</td><td>{n(r.pm10, 1)}</td>
                  <td>{r.distanceKm} km</td>
                  <td title={fmtTime(r.observedAt)}>{fmtAge(r.ageMinutes)}</td>
                  <td><StatusPill status={r.dataStatus} /></td>
                  <td style={{ minWidth: 130 }}><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><b>{Math.round(r.trust.score)}</b><TrustBar score={r.trust.score} category={r.trust.category.key} /></div></td>
                  <td><TrustPill trust={r.trust} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>“Grid distance” is how far the model cell is from the ground. It is not a distance to a physical monitoring station.</p>
      </section>
      <section className="card">
        <h2>Air quality vs. confidence</h2>
        <p className="sub">Bars that diverge reveal grounds where a good reading is weakly supported.</p>
        <div style={{ height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chart} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip /><Legend />
              <Bar dataKey="AQI" fill="#06142b" radius={[6, 6, 0, 0]} /><Bar dataKey="Trust score" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}
