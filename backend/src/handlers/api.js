import { HttpError, json, errorResponse, oneOf, intInRange } from '../utils/http.js';
import { compareAll, getLocations, sortEntries } from '../services/airService.js';
import { ACTIVITIES, recommend, generateAlerts, buildDashboard } from '../services/recommendation.js';
import { SOURCE } from '../services/openMeteo.js';

let cachedStore; // reused across warm Lambda invocations
const getStore = async () => {
  if (!cachedStore) cachedStore = (await import('../database/dynamoStore.js')).createDynamoStore();
  return cachedStore;
};

const envelope = (now, extra) => ({ generatedAt: now.toISOString(), dataMode: 'live', source: SOURCE, ...extra });

const routes = {
  '/api/health': async ({ store, now }) => {
    const db = await store.ping();
    return { status: 'ok', time: now.toISOString(), database: db, service: 'airwindow-api', version: '1.0.0' };
  },
  '/api/locations': async ({ store, now }) => envelope(now, { locations: await getLocations(store) }),
  '/api/compare': async ({ store, now, fetchImpl, q }) => {
    const sort = oneOf(q.sort, ['aqi', 'trust'], 'sort', 'aqi');
    const { entries, failures } = await compareAll({ store, now, fetchImpl });
    return envelope(now, { sort, locations: sortEntries(entries, sort), alerts: generateAlerts(entries), failures });
  },
  '/api/dashboard': async ({ store, now, fetchImpl }) => {
    const { entries, failures } = await compareAll({ store, now, fetchImpl });
    return envelope(now, { summary: buildDashboard(entries, failures), alerts: generateAlerts(entries), locations: sortEntries(entries, 'aqi'), recommendation: recommend(entries, 'cricket', now) });
  },
  '/api/recommendations': async ({ store, now, fetchImpl, q }) => {
    const activity = oneOf(q.activity, Object.keys(ACTIVITIES), 'activity', 'cricket');
    const { entries, failures } = await compareAll({ store, now, fetchImpl });
    return envelope(now, { recommendation: recommend(entries, activity, now), failures });
  },
  '/api/history': async ({ store, now, q }) => {
    const id = q.location;
    if (!id) throw new HttpError(400, 'MISSING_PARAMETER', 'Parameter "location" is required.');
    const hours = intInRange(q.hours, 1, 168, 'hours', 48);
    const loc = (await getLocations(store)).find((l) => l.id === id);
    if (!loc) throw new HttpError(404, 'LOCATION_NOT_FOUND', `No location with id "${id}".`);
    const since = new Date(now - hours * 3600e3).toISOString();
    const [series, snapshots] = await Promise.all([store.getHistory(id, since), store.getSnapshots(id, 100)]);
    return envelope(now, {
      location: loc, hours,
      observationBasis: 'Hourly model values stored in DynamoDB from earlier Open-Meteo retrievals.',
      series: series.filter((p) => new Date(p.time) <= now).map((p) => ({ time: p.time, aqi: p.aqi ?? null, pm25: p.pm25 ?? null, pm10: p.pm10 ?? null, ageHours: Math.round(((now - new Date(p.time)) / 3600e3) * 10) / 10 })),
      snapshots
    });
  }
};

export const handler = async (event, _context, deps = {}) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod || 'GET';
    if (method === 'OPTIONS') return json(204, {});
    const path = (event.rawPath || event.path || '').replace(/\/+$/, '') || '/';
    const route = routes[path];
    if (!route) throw new HttpError(404, 'NOT_FOUND', `No route for ${path}.`);
    if (method !== 'GET') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Only GET is supported.');
    const ctx = { store: deps.store || (await getStore()), now: deps.now || new Date(), fetchImpl: deps.fetchImpl, q: event.queryStringParameters || {} };
    return json(200, await route(ctx));
  } catch (err) {
    return errorResponse(err);
  }
};
