import { useState } from 'react';
import { retentionRows, retentionCounts, filterRetention, retentionCategories } from '../../utils/retentionReport';
import { downloadRetention } from '../../utils/retentionExport';
import { RetentionControls } from './RetentionControls';
import { RetentionTable } from './RetentionTable';
import './retention.css';
export function RetentionPanel({ documents, onOpen }) {
  const [horizon, setHorizon] = useState(30);
  const [bucket, setBucket] = useState('all');
  const [category, setCategory] = useState('all');
  const rows = retentionRows(documents, horizon);
  const counts = retentionCounts(rows);
  const categories = retentionCategories(rows);
  const effectiveCategory = categories.includes(category) ? category : 'all';
  const visible = filterRetention(rows, bucket, effectiveCategory);
  return <section className="review-section">
    <h3>Retention review</h3>
    <p>Review expiry dates on this page. No documents are automatically deleted.</p>
    <div className="retention-counts">
      {Object.entries(counts).map(([key, count]) => <button type="button" key={key} aria-pressed={bucket === key}
        onClick={() => setBucket(bucket === key ? 'all' : key)}><strong>{count}</strong><span>{key}</span></button>)}
    </div>
    <RetentionControls horizon={horizon} bucket={bucket} category={effectiveCategory} categories={categories}
      onHorizon={setHorizon} onBucket={setBucket} onCategory={setCategory} />
    <div className="review-actions"><span role="status">{visible.length} of {rows.length} documents</span>
      <button type="button" disabled={!visible.length} onClick={() => downloadRetention(visible)}>Export filtered report</button></div>
    <RetentionTable rows={visible} onOpen={onOpen} />
  </section>;
}
