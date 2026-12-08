import { useState } from 'react';
import { NOTE_LENGTH } from '../../utils/personalNotes';
export function NoteEditor({ documents, note, onSave, onCancel }) {
  const [id, setId] = useState(note?.documentId || '');
  const [text, setText] = useState(note?.text || '');
  return <form onSubmit={event => { event.preventDefault(); onSave(id, text, note?.id); }}>
    <label>Document <select required value={id} onChange={event => setId(event.target.value)}>
      <option value="">Choose document</option>
      {note && !documents.some(doc => String(doc.id) === id) && <option value={id}>Document {id} (not visible)</option>}
      {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.title}</option>)}
    </select></label>
    <label>Private note <textarea required maxLength={NOTE_LENGTH} value={text} onChange={event => setText(event.target.value)} rows={5}/></label>
    <small>{text.length}/{NOTE_LENGTH}</small>
    <div className="extra-actions"><button type="submit" className="btn btn-primary">Save note</button>
      <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button></div>
  </form>;
}
