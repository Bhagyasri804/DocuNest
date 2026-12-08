export function FavoriteList({ rows, onOpen, onRemove }) {
  return <ul className="extra-list">{rows.map(row => <li key={row.id}>
    <strong>{row.doc?.title || `Document ${row.id} (not visible)`}</strong>
    <p>{row.doc?.category || 'Category unavailable'}</p>
    <small>Added {new Date(row.added).toLocaleDateString()}</small>
    <div className="extra-actions">{row.doc && <button type="button" onClick={() => onOpen(row.doc.id)}>Open</button>}
      <button type="button" onClick={() => onRemove(row.id)}>Remove favorite</button></div>
  </li>)}</ul>;
}
