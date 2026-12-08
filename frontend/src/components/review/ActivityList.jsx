export function ActivityList({ rows, onOpen }) {
  return <ul className="extra-list">{rows.map(({doc,time}) => <li key={doc.id}>
    <button type="button" className="review-link" onClick={() => onOpen(doc.id)}>{doc.title}</button>
    <p>{new Date(time).toLocaleString()} · {doc.category || 'Uncategorized'}</p>
  </li>)}</ul>;
}
