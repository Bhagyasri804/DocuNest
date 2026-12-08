export function RetentionTable({ rows, onOpen }) {
  if (!rows.length) return <p>No documents match the retention filters.</p>;
  return <div className="retention-scroll" tabIndex={0} role="region" aria-label="Retention report table">
    <table className="retention-table">
      <thead><tr><th scope="col">Document</th><th scope="col">Expiry date</th><th scope="col">Remaining</th><th scope="col">Classification</th></tr></thead>
      <tbody>{rows.map(({ doc, date, days, bucket }) => <tr key={doc.id}>
        <td><button type="button" onClick={() => onOpen(doc.id)}>{doc.title}</button><small>{doc.category || 'Uncategorized'}</small></td>
        <td>{date || 'Not set'}</td>
        <td>{days === null ? '—' : days < 0 ? `${-days} days overdue` : `${days} days`}</td>
        <td><span className={`retention-${bucket}`}>{bucket}</span></td>
      </tr>)}</tbody>
    </table>
  </div>;
}
