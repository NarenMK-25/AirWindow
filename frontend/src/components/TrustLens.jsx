import { TRUST_COLOR } from '../utils/format.js';

export const RING_COLORS = { freshness: '#10b981', geographic: '#38bdf8', completeness: '#a78bfa' };

/** Three concentric rings: freshness (outer), geographic relevance (middle), completeness (inner). Centre = Data Trust Score. */
export default function TrustLens({ components, score, category, size = 120, dark = false, label = true }) {
  const stroke = size * 0.075, gap = stroke * 0.6;
  const rings = [['freshness', components.freshness.score], ['geographic', components.geographic.score], ['completeness', components.completeness.score]];
  const track = dark ? 'rgba(255,255,255,.13)' : '#e3e9f2';
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Data Trust Score ${Math.round(score)} out of 100. Freshness ${Math.round(components.freshness.score)}, geographic relevance ${Math.round(components.geographic.score)}, completeness ${Math.round(components.completeness.score)}.`}>
      {rings.map(([key, val], i) => {
        const r = size / 2 - stroke / 2 - i * (stroke + gap) - 1;
        const len = 2 * Math.PI * r;
        return (
          <g key={key} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={RING_COLORS[key]} strokeWidth={stroke} strokeLinecap="round"
              strokeDasharray={`${(len * Math.max(val, 0.5)) / 100} ${len}`} style={{ transition: 'stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)' }} />
          </g>
        );
      })}
      {label && (
        <>
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontFamily="Sora, sans-serif" fontWeight="800" fontSize={size * 0.24} fill={dark ? '#fff' : '#0b1b33'} dy={-size * 0.02}>{Math.round(score)}</text>
          <text x="50%" y="50%" textAnchor="middle" fontSize={size * 0.085} fill={category ? TRUST_COLOR[category] : '#566780'} fontWeight="600" dy={size * 0.15} fontFamily="IBM Plex Sans, sans-serif">trust</text>
        </>
      )}
    </svg>
  );
}

export function LensLegend() {
  return (
    <div className="lens-legend">
      <span><i style={{ background: RING_COLORS.freshness }} />Freshness (outer ring)</span>
      <span><i style={{ background: RING_COLORS.geographic }} />Distance (middle ring)</span>
      <span><i style={{ background: RING_COLORS.completeness }} />Completeness (inner ring)</span>
    </div>
  );
}
