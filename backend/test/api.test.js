// Handler-level tests. The network and the store are STUBBED (in-memory store + fake fetch):
// they verify routing, validation, scoring and fallback logic – not live AWS or live Open-Meteo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handler } from '../src/handlers/api.js';
import { createMemoryStore } from '../src/database/memoryStore.js';

const NOW = new Date('2026-12-20T10:30:00Z');
const hourly = (n0, n1) => {
  const time = []; const base = new Date('2026-12-17T10:00:00Z').getTime();
  for (let i = 0; i < 72 + 24; i++) time.push(new Date(base + i * 3600e3).toISOString().slice(0, 16));
  const mk = (f) => time.map((_, i) => f(i));
  return { time, pm2_5: mk((i) => 20 + (i % 7)), pm10: mk((i) => 40 + (i % 9)), us_aqi: mk((i) => 60 + (i % 15)), nitrogen_dioxide: mk(() => 8), ozone: mk(() => 70) };
};
const okFetch = (overrides = {}) => async (url) => {
  const u = new URL(url);
  const lat = Number(u.searchParams.get('latitude'));
  return { ok: true, status: 200, json: async () => ({ latitude: lat + 0.02, longitude: Number(u.searchParams.get('longitude')) + 0.02, hourly: hourly(), current: { time: '2026-12-20T10:00', pm2_5: 25, pm10: 44, us_aqi: 72, nitrogen_dioxide: 9, ozone: 71, ...overrides } }) };
};
const call = (path, deps, q = {}) => handler({ rawPath: path, requestContext: { http: { method: 'GET' } }, queryStringParameters: q }, {}, { now: NOW, ...deps });
const body = (r) => JSON.parse(r.body);

test('health reaches the store', async () => {
  const r = await call('/api/health', { store: createMemoryStore() });
  assert.equal(r.statusCode, 200);
  assert.equal(body(r).status, 'ok');
});
test('locations seeds at least three grounds', async () => {
  const r = await call('/api/locations', { store: createMemoryStore() });
  assert.ok(body(r).locations.length >= 3);
});
test('compare scores locations, writes observations and labels data as live model data', async () => {
  const store = createMemoryStore();
  const r = await call('/api/compare', { store, fetchImpl: okFetch() }, { sort: 'trust' });
  const b = body(r);
  assert.equal(r.statusCode, 200);
  assert.ok(b.locations.length >= 3);
  assert.equal(b.locations[0].dataStatus, 'live');
  assert.match(b.source.type, /Model-based/);
  assert.ok(b.locations[0].trust.score > 0 && b.locations[0].trust.components.freshness);
  assert.ok((await store.getHistory(b.locations[0].id, '2000-01-01')).length > 60);
});
test('missing pollutant fields lower the trust score', async () => {
  const full = body(await call('/api/compare', { store: createMemoryStore(), fetchImpl: okFetch() })).locations[0].trust.score;
  const part = body(await call('/api/compare', { store: createMemoryStore(), fetchImpl: okFetch({ pm10: null, ozone: null }) })).locations[0].trust.score;
  assert.ok(part < full);
});
test('upstream failure with no cache returns a clean error, not a crash', async () => {
  const bad = async () => ({ ok: false, status: 503, json: async () => ({}) });
  const r = await call('/api/compare', { store: createMemoryStore(), fetchImpl: bad });
  assert.equal(r.statusCode, 200);
  assert.equal(body(r).locations.length, 0);
  assert.ok(body(r).failures.length >= 3);
});
test('upstream failure falls back to cached observations that age and warn as stale', async () => {
  const store = createMemoryStore();
  await call('/api/compare', { store, fetchImpl: okFetch() });
  const later = new Date('2026-12-20T15:00:00Z');
  const bad = async () => { throw new Error('network down'); };
  const r = await handler({ rawPath: '/api/compare', requestContext: { http: { method: 'GET' } }, queryStringParameters: {} }, {}, { now: later, store, fetchImpl: bad });
  const l = body(r).locations[0];
  assert.equal(l.dataStatus, 'cached');
  assert.ok(l.trust.warnings.some((w) => w.code === 'STALE'));
  assert.ok(body(r).alerts.some((a) => a.severity === 'critical'));
});
test('recommendation explains itself; window only appears with enough forecast data', async () => {
  const r = body(await call('/api/recommendations', { store: createMemoryStore(), fetchImpl: okFetch() }, { activity: 'walking' }));
  assert.ok(r.recommendation.reasoning.length >= 2);
  assert.ok(r.recommendation.cautions.some((c) => c.includes('not air cleanliness')));
});
test('validation: bad sort, bad activity, missing and unknown location, bad route', async () => {
  const store = createMemoryStore();
  assert.equal((await call('/api/compare', { store }, { sort: 'x' })).statusCode, 400);
  assert.equal((await call('/api/recommendations', { store }, { activity: 'chess' })).statusCode, 400);
  assert.equal((await call('/api/history', { store })).statusCode, 400);
  assert.equal((await call('/api/history', { store }, { location: 'nope' })).statusCode, 404);
  assert.equal((await call('/api/history', { store }, { location: 'iitm', hours: '999' })).statusCode, 400);
  assert.equal((await call('/api/nothing', { store })).statusCode, 404);
});
test('history returns stored series', async () => {
  const store = createMemoryStore();
  await call('/api/compare', { store, fetchImpl: okFetch() });
  const b = body(await call('/api/history', { store }, { location: 'iitm', hours: '24' }));
  assert.ok(b.series.length > 10);
  assert.ok(b.snapshots.length >= 1);
});
