import { queueCounts } from '../../utils/readingQueue';
export function QueueStats({ entries }) {
  const counts = queueCounts(entries);
  return <div className="queue-stats">
    {Object.entries(counts).map(([status, count]) => <div key={status}>
      <strong>{count}</strong><span>{status}</span>
    </div>)}
    <div><strong>{entries.length ? Math.round(counts.finished / entries.length * 100) : 0}%</strong><span>complete</span></div>
  </div>;
}
