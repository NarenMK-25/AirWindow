export const round1 = (n) => Math.round(n * 10) / 10;

export function formatAge(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return 'unknown age';
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h >= 48) return `${Math.round(h / 24)} days`;
  return rem ? `${h} h ${rem} min` : `${h} h`;
}
