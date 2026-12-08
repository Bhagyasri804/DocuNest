import { MAX_SELECTION } from '../../utils/reviewSelection';
export function SelectionList({ documents, selection }) {
  if (!documents.length) return <p>No documents on this page.</p>;
  return <fieldset className="review-fieldset">
    <legend>Choose documents from this page</legend>
    <div className="review-list">
      {documents.map(doc => {
        const checked = selection.ids.includes(String(doc.id));
        return <label className="review-check" key={doc.id}>
          <input type="checkbox" checked={checked}
            disabled={!checked && selection.ids.length >= MAX_SELECTION}
            onChange={() => selection.toggle(doc.id)} />
          <span><strong>{doc.title}</strong><small>{doc.category || 'Uncategorized'} · {doc.approval_status || 'Draft'}</small></span>
        </label>;
      })}
    </div>
  </fieldset>;
}
