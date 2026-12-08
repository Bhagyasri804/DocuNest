import { useState } from 'react';
import { qualityReport } from '../../utils/reviewQuality';
export function QualityPanel({ documents, onOpen }) {
  const [issue,setIssue] = useState('all');
  const report = qualityReport(documents);
  const rows = report.rows.filter(row => issue === 'all' || row.issues.includes(issue));
  return <section className="review-section">
    <h3>Metadata completeness</h3>
    <p>Checks five fields on this page. Missing optional fields are suggestions for review, not errors or compliance violations.</p>
    <p role="status">Average completeness: {report.average === null ? 'No documents' : `${report.average}%`}</p>
    {report.counts.map(([name,count]) => <button type="button" key={name} className="btn btn-secondary btn-sm review-issue" aria-pressed={issue===name} onClick={()=>setIssue(issue===name?'all':name)}>{name} ({count})</button>)}
    {issue !== 'all' && <button type="button" className="review-link" onClick={()=>setIssue('all')}>Clear filter</button>}
    <ul className="review-items">{rows.map(({doc,issues,completeness}) => <li key={doc.id}>
      <button type="button" className="review-link" onClick={()=>onOpen(doc.id)}>{doc.title}</button>
      <progress max={100} value={completeness} aria-label={`${doc.title} completeness`}/><small>{completeness}% · {issues.join(', ') || 'All five fields present'}</small>
    </li>)}</ul>
    {!rows.length && <p>No matching documents.</p>}
  </section>;
}
