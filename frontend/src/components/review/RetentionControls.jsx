import { RETENTION_BUCKETS } from '../../utils/retentionReport';
export function RetentionControls({ horizon, bucket, category, categories, onHorizon, onBucket, onCategory }) {
  return <div className="review-form">
    <label>Upcoming period<select value={horizon} onChange={e => onHorizon(Number(e.target.value))}>
      {[7, 14, 30, 60, 90].map(days => <option key={days} value={days}>{days} days</option>)}
    </select></label>
    <label>Expiry classification<select value={bucket} onChange={e => onBucket(e.target.value)}>
      <option value="all">All classifications</option>
      {RETENTION_BUCKETS.map(value => <option key={value} value={value}>{value}</option>)}
    </select></label>
    <label>Category<select value={category} onChange={e => onCategory(e.target.value)}>
      <option value="all">All categories</option>
      {categories.map(value => <option key={value} value={value}>{value}</option>)}
    </select></label>
  </div>;
}
