import { AlertTriangle, Info, Loader2, OctagonAlert, RefreshCw } from 'lucide-react';
import { STATUS_LABEL, VERDICT, TRUST_COLOR, fmtTime } from '../utils/format.js';

export const Loading = ({ text = 'Fetching air-quality evidence…' }) => (
  <div className="state" role="status"><div className="loader" /><p>{text}</p></div>
);
export const ErrorState = ({ message, onRetry, onDemo }) => (
  <div className="card state" role="alert">
    <OctagonAlert size={34} color="#e11d48" />
    <h3>We couldn’t load the data</h3>
    <p style={{ maxWidth: 520 }}>{message}</p>
    <div className="top-actions">
      {onRetry && <button className="btn primary" onClick={onRetry}><RefreshCw size={16} />Try again</button>}
      {onDemo && <button className="btn" onClick={onDemo}>Preview with the demo sample</button>}
    </div>
  </div>
);
export const Empty = ({ title, children }) => (<div className="state"><Info size={30} /><h3>{title}</h3><p style={{ maxWidth: 460 }}>{children}</p></div>);
export const StatusPill = ({ status }) => (<span className={`pill ${status}`}><span className="dot" />{STATUS_LABEL[status] || status}</span>);
export const VerdictPill = ({ verdict }) => { const v = VERDICT[verdict] || VERDICT.unknown; return <span className={`pill ${v.tone}`}>{v.label}</span>; };
export const TrustPill = ({ trust }) => { const tone = trust.category.key === 'high' ? 'good' : trust.category.key === 'moderate' ? 'warn' : 'bad'; return <span className={`pill ${tone}`}>{trust.category.label}</span>; };
export const TrustBar = ({ score, category }) => (<div className="bar" aria-hidden="true"><i style={{ width: `${score}%`, background: TRUST_COLOR[category] }} /></div>);

export function SourceBanner({ data, mode }) {
  if (!data) return null;
  if (mode === 'demo') {
    return (<div className="banner demo" role="note"><AlertTriangle size={18} /><div><b>Demonstration data – not real measurements.</b> These values are synthetic and were created to show how the Data Trust Engine reacts to stale, distant and incomplete readings. Switch to “Live AWS” to see real model data.</div></div>);
  }
  return (
    <div className="banner info" role="note"><Info size={18} /><div>
      <b>Source: {data.source?.name}.</b> {data.source?.type}. Updated {fmtTime(data.generatedAt)}. AirWindow compares model-based estimates for each ground, not verified readings from a nearby physical station.
    </div></div>
  );
}
export const Spinner = () => <Loader2 size={16} className="spin" />;
