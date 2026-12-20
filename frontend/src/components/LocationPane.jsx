import { Clock, MapPin } from 'lucide-react';
import TrustLens from './TrustLens.jsx';
import { StatusPill } from './ui.jsx';
import { fmtAge } from '../utils/format.js';

/** Low trust "fogs" the glass: the AQI number blurs slightly and a frost layer builds up. Values stay readable and are in the label. */
export default function LocationPane({ e, onOpen }) {
  const t = e.trust.score;
  const fog = Math.max(0, (100 - t) / 100);
  const style = { '--fog': (fog * 0.75).toFixed(2), '--glass': `${(fog * 2.2).toFixed(1)}px`, '--num-blur': `${(fog * 2.4).toFixed(1)}px` };
  return (
    <button className="pane" style={style} onClick={() => onOpen?.(e.id)} aria-label={`${e.name}: AQI ${e.aqi ?? 'unavailable'}, ${e.aqiCategory.label}. Trust ${Math.round(t)}, ${e.trust.category.label}. Open trust analysis.`}>
      <header>
        <h3>{e.name}</h3>
        <div className="kind">{e.kind}</div>
      </header>
      <div className="pane-body">
        <div>
          <div className="aqi" style={{ color: e.aqiCategory.color }}>{e.aqi ?? '—'}</div>
          <div className="aqi-cat"><span className="dot" style={{ color: e.aqiCategory.color }} />{e.aqiCategory.label}</div>
        </div>
        <TrustLens components={e.trust.components} score={t} category={e.trust.category.key} size={104} />
      </div>
      <div className="chips">
        <StatusPill status={e.dataStatus} />
        <span className="pill"><Clock size={12} />{fmtAge(e.ageMinutes)} old</span>
        <span className="pill"><MapPin size={12} />{e.distanceKm} km</span>
      </div>
      {t < 50 && <span className="frost-note">Low trust – frosted</span>}
      <div className="frost-layer" />
    </button>
  );
}
