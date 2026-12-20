import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAir, useRequest } from '../hooks/useAir.jsx';
import { Loading, ErrorState, SourceBanner, Empty } from '../components/ui.jsx';
import { fmtDayHour, fmtTime } from '../utils/format.js';

const axis = { tick: { fontSize: 12 }, stroke: '#94a3b8' };

export default function History() {
  const { data: dash, loading: dl, error: de, api, mode, setMode, refresh } = useAir();
  const [loc, setLoc] = useState(null);
  const [hours, setHours] = useState(48);
  const id = loc || dash?.locations?.[0]?.id;
  const { data, loading, error } = useRequest(() => (id ? api.history(id, hours) : Promise.resolve(null)), [id, hours, mode]);
  if (dl && !dash) return <Loading />;
  if (de) return <ErrorState message={de} onRetry={refresh} onDemo={mode === 'live' ? () => setMode('demo') : undefined} />;

  const series = (data?.series || []).map((p) => ({ ...p, label: fmtDayHour(p.time) }));
  const snaps = (data?.snapshots || []).map((s) => ({ ...s, label: fmtTime(s.fetchedAt) }));
  const basis = mode === 'demo' ? 'Synthetic demonstration series' : 'Stored hourly model values (DynamoDB)';

  return (
    <>
      <SourceBanner data={data || dash} mode={mode} />
      <section className="card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><h2>Trends for one ground</h2><p className="sub" style={{ marginBottom: 0 }}>Chart basis: <b>{basis}</b>. {mode === 'live' ? 'These are earlier model estimates saved by this app, not physical station records.' : 'Not real measurements.'}</p></div>
        <div className="top-actions">
          <select aria-label="Location" value={id || ''} onChange={(e) => setLoc(e.target.value)}>{dash.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
          <select aria-label="Time range" value={hours} onChange={(e) => setHours(+e.target.value)}>{[24, 48, 72].map((h) => <option key={h} value={h}>Last {h} h</option>)}</select>
        </div>
      </section>
      {loading && <Loading text="Reading stored observations…" />}
      {error && <ErrorState message={error} />}
      {data && !loading && !series.length && <Empty title="No stored observations yet">Press Refresh on the Overview page to retrieve and store the latest readings, then come back.</Empty>}
      {data && !loading && series.length > 0 && (
        <>
          <section className="card"><h2>AQI trend</h2><p className="sub">US AQI per hour</p>
            <div style={{ height: 280 }}><ResponsiveContainer><AreaChart data={series} margin={{ left: -12 }}>
              <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity=".45" /><stop offset="100%" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf3" vertical={false} /><XAxis dataKey="label" interval="preserveStartEnd" minTickGap={40} {...axis} /><YAxis {...axis} /><Tooltip />
              <Area type="monotone" dataKey="aqi" name="AQI" stroke="#047857" strokeWidth={2.4} fill="url(#g)" connectNulls />
            </AreaChart></ResponsiveContainer></div></section>
          <section className="grid2">
            <div className="card"><h2>PM2.5 and PM10</h2><p className="sub">µg/m³</p>
              <div style={{ height: 260 }}><ResponsiveContainer><LineChart data={series} margin={{ left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf3" vertical={false} /><XAxis dataKey="label" interval="preserveStartEnd" minTickGap={40} {...axis} /><YAxis {...axis} /><Tooltip /><Legend />
                <Line type="monotone" dataKey="pm25" name="PM2.5" stroke="#06142b" strokeWidth={2.2} dot={false} connectNulls />
                <Line type="monotone" dataKey="pm10" name="PM10" stroke="#38bdf8" strokeWidth={2.2} dot={false} connectNulls />
              </LineChart></ResponsiveContainer></div></div>
            <div className="card"><h2>Freshness over time</h2><p className="sub">Observation age at each retrieval, and the trust it earned</p>
              {snaps.length < 2 ? <Empty title="Needs more refreshes">Each refresh records one snapshot. Refresh a few more times to draw this chart.</Empty> :
                <div style={{ height: 260 }}><ResponsiveContainer><LineChart data={snaps} margin={{ left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ebf3" vertical={false} /><XAxis dataKey="label" interval="preserveStartEnd" minTickGap={50} {...axis} />
                  <YAxis yAxisId="a" {...axis} /><YAxis yAxisId="b" orientation="right" domain={[0, 100]} {...axis} /><Tooltip /><Legend />
                  <Line yAxisId="a" type="monotone" dataKey="ageMinutes" name="Age (min)" stroke="#f59e0b" strokeWidth={2.2} dot={false} />
                  <Line yAxisId="b" type="monotone" dataKey="trust" name="Trust score" stroke="#10b981" strokeWidth={2.2} dot={false} />
                </LineChart></ResponsiveContainer></div>}
            </div>
          </section>
        </>
      )}
    </>
  );
}
