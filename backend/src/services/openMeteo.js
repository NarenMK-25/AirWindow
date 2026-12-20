import { HttpError } from '../utils/http.js';

export const SOURCE = {
  name: 'Open-Meteo Air Quality API',
  type: 'Model-based estimate (CAMS atmospheric composition model), not a physical monitoring station',
  url: 'https://open-meteo.com/en/docs/air-quality-api'
};

const BASE = process.env.OPEN_METEO_URL || 'https://air-quality-api.open-meteo.com/v1/air-quality';
const VARS = 'pm10,pm2_5,us_aqi,nitrogen_dioxide,ozone';
const iso = (t) => new Date(`${t}:00Z`).toISOString(); // Open-Meteo returns GMT as "YYYY-MM-DDTHH:mm"
const val = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Fetch current values plus 3 days of past hourly values and 2 days of model forecast. */
export async function fetchAirQuality({ lat, lng }, { fetchImpl = fetch, timeoutMs = 8000, now = new Date() } = {}) {
  const qs = new URLSearchParams({
    latitude: String(lat), longitude: String(lng),
    current: VARS, hourly: VARS, past_days: '3', forecast_days: '2', timezone: 'GMT'
  });
  let res;
  try {
    res = await fetchImpl(`${BASE}?${qs}`, { signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    throw new HttpError(502, 'UPSTREAM_UNREACHABLE', `Open-Meteo could not be reached: ${err.message}`);
  }
  if (!res.ok) throw new HttpError(502, 'UPSTREAM_ERROR', `Open-Meteo responded with HTTP ${res.status}.`);
  const body = await res.json();
  if (!body?.hourly?.time) throw new HttpError(502, 'UPSTREAM_BAD_PAYLOAD', 'Open-Meteo returned an unexpected payload.');

  const h = body.hourly;
  const points = h.time.map((t, i) => ({
    time: iso(t), pm25: val(h.pm2_5?.[i]), pm10: val(h.pm10?.[i]), aqi: val(h.us_aqi?.[i]),
    no2: val(h.nitrogen_dioxide?.[i]), o3: val(h.ozone?.[i])
  }));
  const past = points.filter((p) => new Date(p.time) <= now);
  const forecast = points.filter((p) => new Date(p.time) > now);

  let observation;
  if (body.current?.time) {
    const c = body.current;
    observation = { time: iso(c.time), pm25: val(c.pm2_5), pm10: val(c.pm10), aqi: val(c.us_aqi), no2: val(c.nitrogen_dioxide), o3: val(c.ozone) };
  } else {
    observation = [...past].reverse().find((p) => p.aqi != null || p.pm25 != null);
  }
  if (!observation) throw new HttpError(502, 'UPSTREAM_NO_DATA', 'Open-Meteo returned no usable observation for this location.');

  return { observation, gridLat: body.latitude, gridLng: body.longitude, past, forecast };
}
