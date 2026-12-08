export function OwnerDocuments({ row, onOpen }) {
  if (!row) return <p>Select an owner group to see documents.</p>;
  return <div><h4>{row.name} — visible documents</h4><ul className="extra-list">{row.documents.map(doc => <li key={doc.id}>
    <button type="button" className="review-link" onClick={() => onOpen(doc.id)}>{doc.title}</button><small>{doc.category || 'Uncategorized'}</small>
  </li>)}</ul></div>;
}
