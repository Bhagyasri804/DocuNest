import { formatStorage } from '../../utils/storageReport';
export function StorageSummary({ report, count }) {
  return <div className="storage-summary">
    <div><span>Visible documents</span><strong>{count}</strong></div>
    <div><span>Combined file size</span><strong>{formatStorage(report.total)}</strong></div>
    <div><span>Average file size</span><strong>{formatStorage(count ? Math.round(report.total / count) : 0)}</strong></div>
    <div><span>Largest file</span><strong>{formatStorage(Number(report.largest[0]?.file_size) || 0)}</strong></div>
  </div>;
}
