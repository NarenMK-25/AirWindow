// Generates frontend/src/assets/demo.json – SYNTHETIC demonstration data. Values are invented to show how the
// Data Trust Engine behaves (fresh/stale/distant/incomplete). They are NOT measurements and are labelled as such in the UI.
import { writeFileSync } from 'node:fs';
import { buildEntry, sortEntries } from '../backend/src/services/airService.js';
import { ACTIVITIES, recommend, generateAlerts, buildDashboard } from '../backend/src/services/recommendation.js';
import { computeTrust } from '../backend/src/services/trustEngine.js';

const now = new Date();
const minsAgo = (m) => new Date(now - m * 60000).toISOString();
const SRC = { name: 'AirWindow demonstration sample', type: 'Synthetic values for demonstration only – not real measurements', url: '' };

const defs = [
  { id: 'demo-a', name: 'Demo Ground A – Riverside Oval', kind: 'Cricket ground', lat: 13.06, lng: 80.27, grid: [13.062, 80.272], age: 25, o: { aqi: 42, pm25: 11, pm10: 24, no2: 9, o3: 48 } },
  { id: 'demo-b', name: 'Demo Ground B – Harbour Nets', kind: 'Practice nets', lat: 13.1, lng: 80.3, grid: [13.33, 80.4], age: 15, o: { aqi: 58, pm25: 16, pm10: 31, no2: 12, o3: 55 } },
  { id: 'demo-c', name: 'Demo Ground C – Hilltop Pitch', kind: 'Outdoor pitch', lat: 13.0, lng: 80.2, grid: [13.003, 80.203], age: 245, o: { aqi: 35, pm25: 8, pm10: 19, no2: 6, o3: 44 } },
  { id: 'demo-d', name: 'Demo Ground D – Mill Road Park', kind: 'Running loop', lat: 13.03, lng: 80.24, grid: [13.05, 80.25], age: 150, o: { aqi: 88, pm25: 30, pm10: null, no2: null, o3: null } },
  { id: 'demo-e', name: 'Demo Ground E – Quarry Field', kind: 'Open field', lat: 12.95, lng: 80.15, grid: [13.31, 80.15], age: 1500, o: { aqi: 120, pm25: 44, pm10: 70, no2: 25, o3: 60 } }
];

const wave = (base, i, amp, ph = 0) => Math.max(5, Math.round(base + amp * Math.sin((i + ph) / 3.8)));
const forecast = (aqi) => Array.from({ length: 24 }, (_, i) => ({ time: new Date(now.getTime() + (i + 1) * 3600e3).toISOString(), aqi: wave(aqi, i, 18, 2), pm25: wave(aqi / 3.5, i, 5, 2) }));

const entries = defs.map((d) => buildEntry(d, { time: minsAgo(d.age), ...d.o }, { gridLat: d.grid[0], gridLng: d.grid[1], dataStatus: 'demonstration', now, forecast: d.id === 'demo-a' || d.id === 'demo-d' ? forecast(d.o.aqi) : [] }))
  .map((e) => ({ ...e, source: SRC }));

const history = {};
defs.forEach((d, k) => {
  const series = Array.from({ length: 48 }, (_, i) => {
    const hrsAgo = 47 - i;
    return { time: new Date(now - hrsAgo * 3600e3).toISOString(), aqi: wave(d.o.aqi, i, 14, k), pm25: wave(d.o.pm25 ?? 15, i, 5, k), pm10: d.o.pm10 == null ? null : wave(d.o.pm10, i, 8, k), ageHours: hrsAgo };
  });
  const snapshots = Array.from({ length: 12 }, (_, i) => {
    const age = Math.max(5, d.age + (i - 11) * 20 + (i % 3) * 10);
    const t = computeTrust({ ageMinutes: age, distanceKm: e(d).distanceKm, observation: d.o });
    return { fetchedAt: new Date(now - (11 - i) * 3 * 3600e3).toISOString(), ageMinutes: age, trust: t.score, freshness: t.components.freshness.score, geographic: t.components.geographic.score, completeness: t.components.completeness.score };
  });
  history[d.id] = { location: { id: d.id, name: d.name, lat: d.lat, lng: d.lng }, hours: 48, observationBasis: 'Synthetic demonstration series.', series, snapshots };
});
function e(d) { return entries.find((x) => x.id === d.id); }

const out = {
  generatedAt: now.toISOString(), dataMode: 'demonstration', source: SRC,
  compare: { locations: sortEntries(entries, 'aqi'), alerts: generateAlerts(entries), failures: [] },
  dashboard: { summary: buildDashboard(entries), alerts: generateAlerts(entries), locations: sortEntries(entries, 'aqi'), recommendation: recommend(entries, 'cricket', now) },
  recommendations: Object.fromEntries(Object.keys(ACTIVITIES).map((k) => [k, recommend(entries, k, now)])),
  history
};
out.dashboard.summary.dataStatus = 'demonstration';
writeFileSync(new URL('../frontend/src/assets/demo.json', import.meta.url), JSON.stringify(out));
console.log('demo.json written:', entries.map((x) => `${x.id}:${x.trust.score}`).join(' '));
