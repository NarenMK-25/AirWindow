// Client-side mirror of backend/src/services/trustEngine.js – used only by the interactive Trust Simulator.
export const freshness = (a) => (a <= 60 ? 100 : a <= 240 ? 100 - ((a - 60) / 180) * 60 : a <= 720 ? 40 - ((a - 240) / 480) * 40 : 0);
export const geographic = (d) => (d <= 2 ? 100 : d <= 25 ? 100 - ((d - 2) / 23) * 60 : d <= 75 ? 40 - ((d - 25) / 50) * 40 : 0);
export const completeness = (present, total = 5) => (present / total) * 100;
export function simulate({ age, distance, present }) {
  const f = freshness(age), g = geographic(distance), c = completeness(present);
  const score = Math.round((0.4 * f + 0.35 * g + 0.25 * c) * 10) / 10;
  const category = score >= 80 ? 'high' : score >= 50 ? 'moderate' : 'low';
  return { f, g, c, score, category, components: { freshness: { score: f }, geographic: { score: g }, completeness: { score: c } } };
}
