import { useState } from 'react';
import { ownerReport } from '../../utils/ownerReport';
import { downloadReport } from '../../utils/reportDownload';
import { OwnerSummary } from './OwnerSummary';
import { OwnerTable } from './OwnerTable';
import { OwnerDocuments } from './OwnerDocuments';
import './reportTables.css';
export function OwnersPanel({ documents, onOpen }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('');
  const rows = ownerReport(documents, query);
  return <section className="review-section extra-review"><h3>Ownership report</h3>
    <p>Owner groups are calculated from the current document page.</p>
    <div className="extra-actions"><input aria-label="Filter owners" placeholder="Find owner" value={query} onChange={event => setQuery(event.target.value)}/>
      <button type="button" disabled={!rows.length} onClick={() => downloadReport('document-owners', ['Owner','Documents','Bytes'], rows.map(row => [row.name,row.count,row.bytes]))}>Export owners</button></div>
    <OwnerSummary rows={rows}/><OwnerTable rows={rows} active={active} onSelect={setActive}/>
    <OwnerDocuments row={rows.find(row => row.key === active)} onOpen={onOpen}/>
  </section>;
}
