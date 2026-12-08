import { formatFileSize } from '../utils/formatFileSize';
export function DocumentMetrics({ counts }) {
  const metrics = [['Documents',counts.total],['Storage',formatFileSize(counts.bytes)],['Favorites',counts.favorites],['Approved',counts.approved],['Expired',counts.expired],['Due within 30 days',counts.expiring]];
  return <div className="tool-metrics">{metrics.map(([name,value]) => <div key={name}><span>{name}</span><strong>{value}</strong></div>)}</div>;
}
