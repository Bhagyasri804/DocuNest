import { QUEUE_STATES } from '../../utils/readingQueue';
export function QueueList({ rows, onStatus, onRemove, onOpen }) {
  if (!rows.length) return <p>No reading references match the filters.</p>;
  return <ul className="review-items queue-list">
    {rows.map(row => <li key={row.id}>
      <strong>{row.doc?.title || 'Document outside current page or unavailable'}</strong>
      <small>Added {new Date(row.addedAt).toLocaleDateString()}</small>
      <div className="review-actions">
        <label>Status <select value={row.status} onChange={event => onStatus(row.id, event.target.value)}>
          {QUEUE_STATES.map(status => <option key={status} value={status}>{status}</option>)}
        </select></label>
        <button type="button" disabled={!row.doc} onClick={() => onOpen(row.doc.id)}>Open</button>
        <button type="button" onClick={() => onRemove(row.id)}>Remove</button>
      </div>
    </li>)}
  </ul>;
}
