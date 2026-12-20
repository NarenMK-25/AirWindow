export function fmtAge(min) {
  if (min == null) return '—';
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  if (h >= 48) return `${Math.round(h / 24)} d`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
export const fmtTime = (iso) => (iso ? new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '—');
export const fmtHour = (iso) => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
export const fmtDayHour = (iso) => new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: '2-digit' }).format(new Date(iso));
export const n = (v, d = 0) => (v == null ? '—' : Number(v).toFixed(d));
export const TRUST_COLOR = { high: '#10b981', moderate: '#f59e0b', low: '#e11d48' };
export const VERDICT = {
  suitable: { label: 'Suitable', tone: 'good' },
  caution: { label: 'Use caution', tone: 'warn' },
  avoid: { label: 'Avoid', tone: 'bad' },
  unknown: { label: 'Unknown', tone: 'muted' }
};
export const STATUS_LABEL = { live: 'Live', cached: 'Cached', demonstration: 'Demo sample', mixed: 'Mixed', unavailable: 'Unavailable' };
