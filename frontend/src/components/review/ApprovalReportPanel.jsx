import { useState } from 'react';
import { approvalReport } from '../../utils/approvalReport';
import { downloadReport } from '../../utils/reportDownload';
import { ApprovalSummary } from './ApprovalSummary';
import { ApprovalReportList } from './ApprovalReportList';
export function ApprovalReportPanel({ documents, onOpen }) {
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const report = approvalReport(documents,status,query);
  return <section className="review-section extra-review"><h3>Approval report</h3>
    <p>Read-only approval status summary for the current page.</p>
    <ApprovalSummary counts={report.counts} status={status} onStatus={setStatus}/>
    <div className="extra-actions"><input aria-label="Search approval report" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search title or owner"/>
      <button type="button" disabled={!report.rows.length} onClick={() => downloadReport('approval-report',['Title','Status','Owner'],report.rows.map(({doc,state}) => [doc.title,state,doc.owner_name]))}>Export report</button></div>
    <p role="status">{report.rows.length} matching documents</p><ApprovalReportList rows={report.rows} onOpen={onOpen}/>
  </section>;
}
