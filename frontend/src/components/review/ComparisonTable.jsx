import { compareDocuments } from '../../utils/documentComparison';
export function ComparisonTable({ documents, differencesOnly, onOpen }) {
  const rows = compareDocuments(documents, differencesOnly);
  return <div className="review-table-wrap" tabIndex={0} aria-label="Scrollable comparison table">
    <table className="review-table">
      <thead><tr><th scope="col">Field</th>{documents.map(doc => <th scope="col" key={doc.id}>
        <button type="button" className="review-link" onClick={() => onOpen(doc.id)}>{doc.title}</button>
      </th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.key} className={row.different ? 'review-different' : ''}>
        <th scope="row">{row.label}{row.different && <small>Different</small>}</th>
        {row.values.map((value, index) => <td key={documents[index].id}>{value}</td>)}
      </tr>)}</tbody>
    </table>
    {!rows.length && <p>No differences in the displayed fields.</p>}
  </div>;
}
