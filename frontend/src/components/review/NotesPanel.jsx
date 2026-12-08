import { useState } from 'react';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { storageKey } from '../../utils/reviewStorage';
import { validNote, saveNote, searchNotes } from '../../utils/personalNotes';
import { NoteEditor } from './NoteEditor';
import { NoteList } from './NoteList';
export function NotesPanel({ userId, documents, onOpen }) {
  const store = useReviewStorage(storageKey(userId, 'notes'), validNote);
  const [editor, setEditor] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  function save(id, text, noteId) {
    try {
      if (store.update(items => saveNote(items, id, text, noteId))) setEditor(null);
      setError('');
    } catch (err) { setError(err.message); }
  }
  return <section className="review-section extra-review">
    <h3>Personal annotations</h3><p>Notes are stored in this browser, not shared with other users.</p>
    <div className="extra-actions"><button type="button" onClick={() => setEditor({})} disabled={!documents.length}>New note</button>
      <input aria-label="Search notes" placeholder="Search notes" value={query} onChange={event => setQuery(event.target.value)}/></div>
    {(error || store.error) && <p role="alert">{error || store.error}</p>}
    {editor && <NoteEditor key={editor.id || 'new'} documents={documents} note={editor} onSave={save} onCancel={() => setEditor(null)}/>}
    <NoteList notes={searchNotes(store.entries, documents, query)} documents={documents} onEdit={setEditor} onOpen={onOpen}
      onDelete={id => { if (window.confirm('Delete this personal note?')) store.update(items => items.filter(note => note.id !== id)); }}/>
  </section>;
}
