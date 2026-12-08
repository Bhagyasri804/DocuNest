import { useState } from 'react';
import { storageReport, fileKind } from '../../utils/storageReport';
import { StorageSummary } from './StorageSummary';
import { StorageGroups } from './StorageGroups';
import { LargestFiles } from './LargestFiles';
import './storageReport.css';
export function StoragePanel({ documents, onOpen }) {
  const [grouping, setGrouping] = useState('type');
  const [active, setActive] = useState('');
  const [limit, setLimit] = useState(10);
  const report = storageReport(documents, grouping);
  const group = report.rows.some(row => row.name === active) ? active : '';
  const visible = report.largest.filter(doc => !group || (grouping === 'type' ? fileKind(doc) : doc.category || 'Uncategorized') === group);
  return <section className="review-section">
    <h3>File storage analysis</h3>
    <p>Calculated from file metadata on the current page, not total server disk usage.</p>
    <StorageSummary report={report} count={documents.length} />
    <div className="review-form">
      <label>Group by<select value={grouping} onChange={e => { setGrouping(e.target.value); setActive(''); }}>
        <option value="type">File type</option><option value="category">Category</option>
      </select></label>
      <label>Largest files shown<select value={limit} onChange={e => setLimit(Number(e.target.value))}>
        {[5, 10, 20, 50].map(value => <option key={value} value={value}>{value}</option>)}
      </select></label>
    </div>
    <StorageGroups rows={report.rows} active={group} onSelect={setActive} />
    {group && <button type="button" onClick={() => setActive('')}>Clear group filter</button>}
    <LargestFiles documents={visible} onOpen={onOpen} limit={limit} />
  </section>;
}
