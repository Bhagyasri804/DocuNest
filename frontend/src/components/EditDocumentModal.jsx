import { useState } from 'react';
import { api } from '../api';
export function EditDocumentModal({ doc, categories, onClose, onSaved, onError }) {
  const [title,setTitle] = useState(doc.title || '');
  const [description,setDescription] = useState(doc.description || '');
  const [category,setCategory] = useState(doc.category || 'General');
  const [busy,setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) return onError('Title is required.');
    setBusy(true);
    try { await api.updateDocument(doc.id,{title:title.trim(),description,category}); onSaved(); onClose(); }
    catch (error) { onError(error.message); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop"><div className="modal-container" role="dialog" aria-modal="true" aria-label="Edit document">
    <div className="modal-header"><h3>Edit document</h3><button className="btn" disabled={busy} onClick={onClose}>Close</button></div>
    <form className="modal-form" onSubmit={submit}>
      <label>Title<input autoFocus required maxLength={255} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>Description<textarea maxLength={5000} value={description} onChange={e=>setDescription(e.target.value)}/></label>
      <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{[...new Set([category,'General',...categories.map(c=>c.name)])].map(name=><option key={name}>{name}</option>)}</select></label>
      <button className="btn btn-primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
    </form>
  </div></div>;
}
