export function ApprovalReportList({ rows, onOpen }) {
  return <ul className="extra-list">{rows.map(({doc,state}) => <li key={doc.id}>
    <button type="button" className="review-link" onClick={() => onOpen(doc.id)}>{doc.title}</button>
    <p>{state} · {doc.owner_name || 'Unknown owner'}</p>
  </li>)}</ul>;
}
