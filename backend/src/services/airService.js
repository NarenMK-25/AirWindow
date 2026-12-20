import { fetchAirQuality, SOURCE } from './openMeteo.js';
import { computeTrust } from './trustEngine.js';
import { aqiCategory } from './aqi.js';
import { haversineKm } from '../utils/geo.js';
import { SEED_LOCATIONS } from '../database/seedLocations.js';

export async function getLocations(store) {
  let locs = await store.listLocations();
  if (!locs.length) {
    await Promise.all(SEED_LOCATIONS.map((l) => store.putLocation(l)));
    locs = SEED_LOCATIONS;
  }
  return locs.sort((a, b) => a.name.localeCompare(b.name));
}

/** Turn an observation + location into the entry shape every endpoint and the UI share. */
export function buildEntry(loc, obs, { gridLat, gridLng, dataStatus, now, forecast = [], upstreamError = null }) {
  const ageMinutes = Math.max(0, Math.round((now - new Date(obs.time)) / 60000));
  const distanceKm = Math.round(haversineKm(loc.lat, loc.lng, gridLat, gridLng) * 10) / 10;
  const trust = computeTrust({ ageMinutes, distanceKm, observation: obs });
  return {
    id: loc.id, name: loc.name, kind: loc.kind, lat: loc.lat, lng: loc.lng,
    gridLat, gridLng, distanceKm,
    observedAt: obs.time, ageMinutes,
    aqi: obs.aqi ?? null, pm25: obs.pm25 ?? null, pm10: obs.pm10 ?? null, no2: obs.no2 ?? null, o3: obs.o3 ?? null,
    aqiCategory: aqiCategory(obs.aqi),
    dataStatus, // 'live' | 'cached' | 'demonstration'
    upstreamError,
    source: SOURCE,
    trust,
    forecast: forecast.filter((p) => p.aqi != null).slice(0, 24).map((p) => ({ time: p.time, aqi: p.aqi, pm25: p.pm25 }))
  };
}

/** Refresh one location: live fetch → persist to DynamoDB → score. Falls back to the newest stored observation. */
export async function refreshLocation(loc, { store, now = new Date(), fetchImpl } = {}) {
  try {
    const r = await fetchAirQuality(loc, { fetchImpl, now });
    const meta = { gridLat: r.gridLat, gridLng: r.gridLng, source: SOURCE.name, sourceType: 'model', fetchedAt: now.toISOString() };
    await store.putObservations(loc.id, r.past.map((p) => ({ ...p, ...meta })));
    const entry = buildEntry(loc, r.observation, { gridLat: r.gridLat, gridLng: r.gridLng, dataStatus: 'live', now, forecast: r.forecast });
    await store.putSnapshot(loc.id, {
      fetchedAt: meta.fetchedAt, observedAt: entry.observedAt, aqi: entry.aqi, ageMinutes: entry.ageMinutes,
      trust: entry.trust.score, freshness: entry.trust.components.freshness.score,
      geographic: entry.trust.components.geographic.score, completeness: entry.trust.components.completeness.score
    });
    return entry;
  } catch (err) {
    const cached = await store.latestObservation(loc.id);
    if (!cached) throw err;
    return buildEntry(loc, cached, {
      gridLat: cached.gridLat, gridLng: cached.gridLng, dataStatus: 'cached', now,
      upstreamError: `${err.code || 'UPSTREAM_FAILURE'}: ${err.message}`
    });
  }
}

export async function compareAll({ store, now, fetchImpl }) {
  const locs = await getLocations(store);
  const results = await Promise.allSettled(locs.map((l) => refreshLocation(l, { store, now, fetchImpl })));
  const entries = [];
  const failures = [];
  results.forEach((r, i) => (r.status === 'fulfilled' ? entries.push(r.value) : failures.push({ id: locs[i].id, name: locs[i].name, error: r.reason?.message })));
  return { entries, failures };
}

export function sortEntries(entries, sort) {
  const copy = [...entries];
  if (sort === 'trust') return copy.sort((a, b) => b.trust.score - a.trust.score);
  return copy.sort((a, b) => (a.aqi ?? Infinity) - (b.aqi ?? Infinity));
}
