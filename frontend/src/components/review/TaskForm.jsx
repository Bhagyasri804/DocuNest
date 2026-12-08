import { useState } from 'react';
import { createTask } from '../../utils/reviewTasks';
export function TaskForm({ documents, onAdd, disabled }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('normal');
  const [due, setDue] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    try {
      const task = createTask({ title, priority, due, documentId });
      if (onAdd(task)) { setTitle(''); setDue(''); setDocumentId(''); setError(''); }
    } catch (err) { setError(err.message); }
  }
  return <form className="review-form" onSubmit={submit}>
    <label>Review task<input value={title} maxLength={120} required onChange={e => setTitle(e.target.value)} placeholder="Check approval status"/></label>
    <label>Priority<select value={priority} onChange={e => setPriority(e.target.value)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
    <label>Due date<input type="date" value={due} onChange={e => setDue(e.target.value)}/></label>
    <label>Document (optional)<select value={documentId} onChange={e => setDocumentId(e.target.value)}><option value="">No document</option>{documents.map(doc => <option value={doc.id} key={doc.id}>{doc.title}</option>)}</select></label>
    <button type="submit" className="btn btn-primary" disabled={disabled}>Add task</button>
    {error && <p role="alert">{error}</p>}
  </form>;
}
