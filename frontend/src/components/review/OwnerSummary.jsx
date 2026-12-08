import { formatStorage } from '../../utils/storageReport';
export function OwnerSummary({ rows }) {
  const count = rows.reduce((sum,row) => sum + row.count,0);
  const bytes = rows.reduce((sum,row) => sum + row.bytes,0);
  return <div className="report-summary"><span><strong>{rows.length}</strong> owner groups</span>
    <span><strong>{count}</strong> documents</span><span><strong>{formatStorage(bytes)}</strong> storage</span></div>;
}
