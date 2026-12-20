import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTrust, freshnessScore, geographicScore, completenessScore } from '../src/services/trustEngine.js';

const full = { pm25: 10, pm10: 20, aqi: 40, no2: 5, o3: 60 };

test('perfect observation scores 100 / high', () => {
  const t = computeTrust({ ageMinutes: 10, distanceKm: 1, observation: full });
  assert.equal(t.score, 100);
  assert.equal(t.category.key, 'high');
  assert.equal(t.warnings.length, 0);
});
test('weights: 0.40 / 0.35 / 0.25 are applied', () => {
  // freshness 40 (4h), geo 100, completeness 100 -> 16 + 35 + 25 = 76
  const t = computeTrust({ ageMinutes: 240, distanceKm: 0, observation: full });
  assert.equal(t.score, 76);
  assert.equal(t.components.freshness.contribution, 16);
  assert.equal(t.category.key, 'moderate');
});
test('missing data lowers confidence and is explained', () => {
  const t = computeTrust({ ageMinutes: 10, distanceKm: 1, observation: { ...full, pm10: null, o3: null } });
  assert.equal(t.components.completeness.score, 60);
  assert.equal(t.score, 90);
  assert.ok(t.warnings.some((w) => w.code === 'INCOMPLETE'));
  assert.ok(t.reasons.some((r) => r.includes('PM10')));
});
test('old observations raise a stale warning', () => {
  const t = computeTrust({ ageMinutes: 240, distanceKm: 1, observation: full });
  assert.ok(t.warnings.some((w) => w.code === 'STALE'));
  assert.ok(t.score < 100);
});
test('distant data point raises a warning and loses points', () => {
  const t = computeTrust({ ageMinutes: 10, distanceKm: 30, observation: full });
  assert.ok(t.warnings.some((w) => w.code === 'DISTANT'));
  assert.ok(t.components.geographic.score < 40);
});
test('category boundaries', () => {
  assert.equal(computeTrust({ ageMinutes: 1440, distanceKm: 80, observation: {} }).category.key, 'low');
});
test('component functions are monotonic', () => {
  assert.ok(freshnessScore(30) >= freshnessScore(120));
  assert.ok(freshnessScore(120) >= freshnessScore(900));
  assert.ok(geographicScore(1) >= geographicScore(10));
  assert.equal(completenessScore({}).score, 0);
});
