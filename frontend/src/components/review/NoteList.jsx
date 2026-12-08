export function NoteList({ notes, documents, onEdit, onDelete, onOpen }) {
  const index = new Map(documents.map(doc => [String(doc.id), doc]));
  if (!notes.length) return <p>No matching notes.</p>;
  return <ul className="extra-list">{notes.map(note => {
    const doc = index.get(note.documentId);
    return <li key={note.id}>
      <strong>{doc?.title || `Document ${note.documentId} (not visible)`}</strong>
      <p className="note-body">{note.text}</p>
      <small>Updated {new Date(note.updated).toLocaleString()}</small>
      <div className="extra-actions">
        {doc && <button type="button" onClick={() => onOpen(doc.id)}>Open document</button>}
        <button type="button" onClick={() => onEdit(note)}>Edit</button>
        <button type="button" onClick={() => onDelete(note.id)}>Delete</button>
      </div>
    </li>;
  })}</ul>;
}
