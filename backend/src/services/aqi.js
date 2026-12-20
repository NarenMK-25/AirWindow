// US EPA AQI categories (Open-Meteo "us_aqi"). These ARE official categories, unlike AirWindow's trust bands.
const BANDS = [
  { max: 50, key: 'good', label: 'Good', color: '#10b981' },
  { max: 100, key: 'moderate', label: 'Moderate', color: '#eab308' },
  { max: 150, key: 'usg', label: 'Unhealthy for sensitive groups', color: '#f97316' },
  { max: 200, key: 'unhealthy', label: 'Unhealthy', color: '#ef4444' },
  { max: 300, key: 'very-unhealthy', label: 'Very unhealthy', color: '#a855f7' },
  { max: Infinity, key: 'hazardous', label: 'Hazardous', color: '#9f1239' }
];

export function aqiCategory(aqi) {
  if (aqi == null) return { key: 'unknown', label: 'No AQI available', color: '#94a3b8' };
  const b = BANDS.find((x) => aqi <= x.max);
  return { key: b.key, label: b.label, color: b.color };
}
