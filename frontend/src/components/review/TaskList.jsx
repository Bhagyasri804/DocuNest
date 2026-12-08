import { localDay } from '../../utils/reviewStorage';
export function TaskList({ tasks, documents, onToggle, onRemove, onOpen }) {
  const today = localDay();
  if (!tasks.length) return <p>No tasks match your filters.</p>;
  return <ul className="review-items">{tasks.map(task => {
    const doc = documents.find(item => String(item.id) === task.documentId);
    return <li key={task.id}>
      <label className="review-inline"><input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)}/>
        <span className={task.done ? 'review-completed' : ''}>{task.title}</span></label>
      <small>{task.priority} priority · {task.due || 'No deadline'}{!task.done && task.due && task.due < today ? ' · Overdue' : ''}</small>
      {task.documentId && (doc ? <button className="review-link" type="button" onClick={() => onOpen(doc.id)}>{doc.title}</button> : <small>Linked document is not on this page.</small>)}
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onRemove(task.id)}>Remove</button>
    </li>;
  })}</ul>;
}
