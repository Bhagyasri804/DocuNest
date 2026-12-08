export function ActivityBars({ groups }) {
  const max = Math.max(1, ...groups.map(([,count]) => count));
  return <div className="activity-bars" aria-label="Document counts by UTC date">{groups.map(([day,count]) => <div key={day}>
    <time dateTime={day}>{day}</time><meter min={0} max={max} value={count} aria-label={`${day}: ${count} documents`}/><span>{count}</span>
  </div>)}</div>;
}
