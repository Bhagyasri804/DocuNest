import { visibleMembers } from '../../utils/collections';
export function CollectionMembers({ collection, documents, selected, onChange, onOpen, onDelete }) {
  const visible = visibleMembers(collection, documents);
  const [missing, total] = [collection.members.length - visible.length, collection.members.length];
  return <section className="collection-members">
    <h4>{collection.name}</h4>
    <p>{total} references · {missing} outside the current page or unavailable.</p>
    <div className="review-actions">
      <button type="button" disabled={!selected.length} onClick={() => onChange(selected, true)}>Add selected documents</button>
      <button type="button" disabled={!selected.length} onClick={() => onChange(selected, false)}>Remove selected</button>
      <button type="button" onClick={() => { if (window.confirm('Delete this collection only?')) onDelete(); }}>Delete collection</button>
    </div>
    <ul className="review-items">
      {visible.map(doc => <li key={doc.id}>
        <strong>{doc.title}</strong>
        <div className="review-actions">
          <button type="button" onClick={() => onOpen(doc.id)}>Open</button>
          <button type="button" onClick={() => onChange([doc.id], false)}>Remove reference</button>
        </div>
      </li>)}
    </ul>
    {!visible.length && <p>No collection members on this page.</p>}
  </section>;
}
