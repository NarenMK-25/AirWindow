import { formatAge, round1 } from '../utils/format.js';

// Project-defined exertion heuristics on the US AQI scale. Not medical advice or an official standard.
export const ACTIVITIES = {
  cricket: { label: 'Cricket practice', good: 75, caution: 125 },
  running: { label: 'Running', good: 50, caution: 100 },
  walking: { label: 'Walking', good: 100, caution: 150 },
  outdoor_sports: { label: 'Outdoor sports', good: 75, caution: 125 }
};
export const MIN_TRUST_FOR_RECOMMENDATION = 50;

export const verdictFor = (aqi, act) => (aqi == null ? 'unknown' : aqi <= act.good ? 'suitable' : aqi <= act.caution ? 'caution' : 'avoid');
const airScore = (aqi) => Math.max(0, Math.min(100, 100 - aqi / 2));
const adjusted = (e) => airScore(e.aqi) * (0.5 + (0.5 * e.trust.score) / 100);

/** Plain-language alerts generated from the scoring results (no canned text about data that isn't there). */
export function generateAlerts(entries) {
  const alerts = [];
  for (const e of entries) {
    const stale = e.trust.warnings.find((w) => w.code === 'STALE');
    const far = e.trust.warnings.find((w) => w.code === 'DISTANT');
    const inc = e.trust.warnings.find((w) => w.code === 'INCOMPLETE');
    if (stale) {
      const fav = e.aqi != null && e.aqi <= 100;
      alerts.push({ severity: 'warning', locationId: e.id, message: `${e.name} has ${fav ? 'a favourable' : 'an'} AQI reading (${e.aqi ?? 'n/a'}), but the observation is ${formatAge(e.ageMinutes)} old. Confidence is reduced (trust ${e.trust.score}).` });
    }
    if (far) alerts.push({ severity: 'warning', locationId: e.id, message: `${e.name}: the data point sits ${e.distanceKm} km from the ground, so local conditions may differ from this reading.` });
    if (inc) alerts.push({ severity: 'info', locationId: e.id, message: `${e.name}: ${inc.message} Missing values lower confidence.` });
    if (e.dataStatus === 'cached') alerts.push({ severity: 'critical', locationId: e.id, message: `${e.name}: live retrieval failed, so the newest stored observation is shown (${e.upstreamError}).` });
  }
  const withAqi = entries.filter((e) => e.aqi != null);
  if (withAqi.length > 1) {
    const lowest = [...withAqi].sort((a, b) => a.aqi - b.aqi)[0];
    const trusted = [...withAqi].sort((a, b) => b.trust.score - a.trust.score)[0];
    if (lowest.id !== trusted.id && trusted.trust.score - lowest.trust.score >= 10) {
      alerts.push({ severity: 'info', locationId: trusted.id, message: `${lowest.name} shows the lowest AQI (${lowest.aqi}) with trust ${lowest.trust.score}, while ${trusted.name} has a more dependable reading (trust ${trusted.trust.score}, AQI ${trusted.aqi}). ${lowest.trust.reasons[0] || ''}`.trim() });
    }
  }
  if (entries.length && entries.every((e) => e.trust.score < MIN_TRUST_FOR_RECOMMENDATION)) {
    alerts.push({ severity: 'critical', message: 'Insufficient reliable information is available for a confident recommendation.' });
  }
  return alerts;
}

function findWindow(entry, act, now) {
  const pts = (entry.forecast || []).filter((p) => new Date(p.time) > now).slice(0, 12);
  if (pts.length < 6) return { window: null, note: 'Not enough time-series data to suggest an activity window, so only current conditions are compared.' };
  const len = 3;
  let best = null;
  for (let i = 0; i + len <= pts.length; i++) {
    const slice = pts.slice(i, i + len);
    const max = Math.max(...slice.map((p) => p.aqi));
    if (!best || max < best.maxAqi) best = { start: slice[0].time, end: new Date(new Date(slice[len - 1].time).getTime() + 3600e3).toISOString(), maxAqi: max };
  }
  if (best.maxAqi > act.caution) return { window: null, note: `No 3-hour block in the next 12 h stays at or below AQI ${act.caution} for ${act.label.toLowerCase()}.` };
  return { window: { ...best, verdict: verdictFor(best.maxAqi, act), basis: 'Model forecast from Open-Meteo (CAMS) – an estimate, not an observation.' }, note: null };
}

export function recommend(entries, activityKey, now = new Date()) {
  const act = ACTIVITIES[activityKey];
  const usable = entries.filter((e) => e.aqi != null);
  const eligible = usable.filter((e) => e.trust.score >= MIN_TRUST_FOR_RECOMMENDATION);
  const cautions = [
    'Trust Score measures confidence in the data, not air cleanliness or health safety.',
    'Values are model-based estimates for a grid cell, not verified readings from a nearby physical station.',
    'Thresholds are project-defined heuristics, not medical advice. People with respiratory or heart conditions should follow their clinician’s guidance.'
  ];
  const ranked = usable.map((e) => ({
    id: e.id, name: e.name, aqi: e.aqi, trust: e.trust.score, confidence: e.trust.category.label,
    verdict: verdictFor(e.aqi, act), eligible: e.trust.score >= MIN_TRUST_FOR_RECOMMENDATION, evidenceScore: round1(adjusted(e)), ageMinutes: e.ageMinutes, distanceKm: e.distanceKm
  })).sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.evidenceScore - a.evidenceScore);

  if (!eligible.length) {
    return { activity: activityKey, activityLabel: act.label, status: 'insufficient', preferred: null, headline: 'Insufficient reliable information is available for a confident recommendation.',
      reasoning: ['Every location scored below the minimum Data Trust Score of 50 needed to recommend a ground.', ...usable.map((e) => `${e.name}: trust ${e.trust.score} – ${e.trust.reasons[0]}`)], window: null, windowNote: null, ranked, cautions, thresholds: act };
  }

  const best = [...eligible].sort((a, b) => adjusted(b) - adjusted(a))[0];
  const v = verdictFor(best.aqi, act);
  const reasoning = [
    `${best.name} has the strongest evidence-adjusted result: AQI ${best.aqi} (${best.aqiCategory.label}) with trust ${best.trust.score} (${best.trust.category.label.toLowerCase()}).`,
    `For ${act.label.toLowerCase()} this project treats AQI ≤ ${act.good} as suitable and ≤ ${act.caution} as “use caution”; ${best.name} is “${v}”.`
  ];
  const lowest = [...usable].sort((a, b) => a.aqi - b.aqi)[0];
  if (lowest.id !== best.id) {
    reasoning.push(`${lowest.name} reports a lower AQI (${lowest.aqi}) but was not chosen: trust ${lowest.trust.score}. ${lowest.trust.reasons[0] || ''}`.trim());
  }
  usable.filter((e) => e.trust.score < MIN_TRUST_FOR_RECOMMENDATION).forEach((e) => reasoning.push(`${e.name} was excluded (trust ${e.trust.score} < ${MIN_TRUST_FOR_RECOMMENDATION}).`));
  if (best.trust.warnings.length) cautions.unshift(...best.trust.warnings.map((w) => w.message));
  const { window, note } = findWindow(best, act, now);
  const headline = v === 'avoid'
    ? `Conditions look poor everywhere we can trust. ${best.name} is the least affected, but ${act.label.toLowerCase()} is not advised right now.`
    : `${best.name} is the preferred location for ${act.label.toLowerCase()} based on the available evidence.`;
  return { activity: activityKey, activityLabel: act.label, status: 'ok', preferred: { id: best.id, name: best.name, aqi: best.aqi, trust: best.trust.score, confidence: best.trust.category.label, verdict: v }, headline, reasoning, window, windowNote: note, ranked, cautions, thresholds: act };
}

export function buildDashboard(entries, failures = []) {
  const avg = (k) => { const v = entries.map((e) => e[k]).filter((x) => x != null); return v.length ? round1(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const aqis = entries.map((e) => e.aqi).filter((x) => x != null);
  const meanTrust = entries.length ? round1(entries.reduce((a, e) => a + e.trust.score, 0) / entries.length) : null;
  const latest = entries.map((e) => e.observedAt).sort().pop() || null;
  const statuses = [...new Set(entries.map((e) => e.dataStatus))];
  const quality = meanTrust == null ? 'No data' : meanTrust >= 80 ? 'High confidence' : meanTrust >= 50 ? 'Moderate confidence' : 'Low confidence';
  return {
    meanAqi: avg('aqi'), minAqi: aqis.length ? Math.min(...aqis) : null, maxAqi: aqis.length ? Math.max(...aqis) : null,
    meanPm25: avg('pm25'), meanPm10: avg('pm10'),
    modelGridPoints: new Set(entries.map((e) => `${e.gridLat},${e.gridLng}`)).size, physicalStations: 0,
    locationCount: entries.length, latestObservation: latest, meanTrust, dataQuality: quality,
    dataStatus: statuses.length === 1 ? statuses[0] : statuses.length ? 'mixed' : 'unavailable', failures,
    lowTrustCount: entries.filter((e) => e.trust.score < 50).length, staleCount: entries.filter((e) => e.trust.warnings.some((w) => w.code === 'STALE')).length
  };
}
