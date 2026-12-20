import { round1, formatAge } from '../utils/format.js';

/**
 * AirWindow Data Trust Engine
 * Data Trust Score = 0.40 × Freshness + 0.35 × Geographic relevance + 0.25 × Completeness
 * Categories (project-defined, NOT an official environmental standard):
 *   80–100 High · 50–79 Moderate · 0–49 Low
 * The score describes confidence in the observation. It says nothing about how clean the air is.
 */
export const WEIGHTS = { freshness: 0.4, geographic: 0.35, completeness: 0.25 };
export const COMPLETENESS_FIELDS = ['pm25', 'pm10', 'aqi', 'no2', 'o3'];
export const FIELD_LABELS = { pm25: 'PM2.5', pm10: 'PM10', aqi: 'US AQI', no2: 'NO₂', o3: 'Ozone' };

const num = (v) => typeof v === 'number' && Number.isFinite(v);

export function freshnessScore(ageMinutes) {
  if (!num(ageMinutes)) return 0;
  const a = Math.max(0, ageMinutes);
  if (a <= 60) return 100; //                      ≤ 1 h   : full marks
  if (a <= 240) return 100 - ((a - 60) / 180) * 60; //  1–4 h  : 100 → 40
  if (a <= 720) return 40 - ((a - 240) / 480) * 40; //  4–12 h : 40 → 0
  return 0;
}

export function geographicScore(distanceKm) {
  if (!num(distanceKm)) return 0;
  const d = Math.max(0, distanceKm);
  if (d <= 2) return 100; //                          ≤ 2 km  : full marks
  if (d <= 25) return 100 - ((d - 2) / 23) * 60; //  2–25 km: 100 → 40
  if (d <= 75) return 40 - ((d - 25) / 50) * 40; //  25–75 km: 40 → 0
  return 0;
}

export function completenessScore(observation = {}) {
  const missing = COMPLETENESS_FIELDS.filter((f) => !num(observation[f]));
  const present = COMPLETENESS_FIELDS.length - missing.length;
  return { score: (present / COMPLETENESS_FIELDS.length) * 100, missing, present };
}

export function trustCategory(score) {
  if (score >= 80) return { key: 'high', label: 'High confidence' };
  if (score >= 50) return { key: 'moderate', label: 'Moderate confidence' };
  return { key: 'low', label: 'Low confidence' };
}

export function computeTrust({ ageMinutes, distanceKm, observation }, opts = {}) {
  const staleAfter = opts.staleAfterMinutes ?? Number(process.env.STALE_AFTER_MINUTES || 180);
  const farKm = opts.farKm ?? Number(process.env.FAR_DISTANCE_KM || 15);

  const f = freshnessScore(ageMinutes);
  const g = geographicScore(distanceKm);
  const c = completenessScore(observation);

  const parts = {
    freshness: { score: f, weight: WEIGHTS.freshness },
    geographic: { score: g, weight: WEIGHTS.geographic },
    completeness: { score: c.score, weight: WEIGHTS.completeness }
  };
  for (const p of Object.values(parts)) {
    p.contribution = round1(p.weight * p.score);
    p.pointsLost = round1(p.weight * (100 - p.score));
    p.score = round1(p.score);
  }

  const total = round1(WEIGHTS.freshness * f + WEIGHTS.geographic * g + WEIGHTS.completeness * c.score);
  const reasons = [];
  const warnings = [];

  if (parts.freshness.pointsLost > 0.05) {
    reasons.push(`Freshness −${parts.freshness.pointsLost} pts: the observation is ${formatAge(ageMinutes)} old.`);
  }
  if (parts.geographic.pointsLost > 0.05) {
    reasons.push(`Distance −${parts.geographic.pointsLost} pts: the data point is ${round1(distanceKm)} km from the chosen ground.`);
  }
  if (c.missing.length) {
    reasons.push(`Completeness −${parts.completeness.pointsLost} pts: missing ${c.missing.map((m) => FIELD_LABELS[m]).join(', ')}.`);
  }
  if (ageMinutes > staleAfter) {
    warnings.push({ code: 'STALE', message: `Stale data: observation is ${formatAge(ageMinutes)} old (limit ${formatAge(staleAfter)}).` });
  }
  if (distanceKm > farKm) {
    warnings.push({ code: 'DISTANT', message: `Distant data point: ${round1(distanceKm)} km away (limit ${farKm} km). Conditions at the ground may differ.` });
  }
  if (c.missing.length) {
    warnings.push({ code: 'INCOMPLETE', message: `Missing fields: ${c.missing.map((m) => FIELD_LABELS[m]).join(', ')}.` });
  }
  if (!reasons.length) reasons.push('No deductions: the observation is recent, close and complete.');

  return {
    score: total,
    category: trustCategory(total),
    components: parts,
    missingFields: c.missing,
    reasons,
    warnings,
    formula: '0.40 × Freshness + 0.35 × Geographic relevance + 0.25 × Completeness',
    notice: 'Trust describes confidence in the data, not how clean the air is.'
  };
}
