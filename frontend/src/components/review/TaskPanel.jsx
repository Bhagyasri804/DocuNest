import { useState } from 'react';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { storageKey } from '../../utils/reviewStorage';
import { validTask, TASK_LIMIT, filterTasks } from '../../utils/reviewTasks';
import { TaskForm } from './TaskForm';
import { TaskList } from './TaskList';
export function TaskPanel({ userId, documents, onOpen }) {
  const store = useReviewStorage(storageKey(userId,'tasks'), validTask);
  const [status, setStatus] = useState('open');
  const [search, setSearch] = useState('');
  const done = store.entries.filter(task => task.done).length;
  return <section className="review-section">
    <h3>Personal review checklist</h3><p>Saved in this browser only. Do not enter confidential information.</p>
    <p role="status">{done} of {store.entries.length} complete · Limit {TASK_LIMIT} tasks</p>
    <progress max={Math.max(store.entries.length,1)} value={done} aria-label="Checklist completion"/>
    <TaskForm documents={documents} disabled={store.entries.length >= TASK_LIMIT} onAdd={task => store.update(items => items.length < TASK_LIMIT ? [...items,task] : items)}/>
    <div className="review-actions"><label>Search tasks <input value={search} onChange={e => setSearch(e.target.value)}/></label>
      <label>Status <select value={status} onChange={e => setStatus(e.target.value)}><option value="open">Open</option><option value="done">Completed</option><option value="all">All</option></select></label>
    </div>
    {store.error && <p role="alert">{store.error}</p>}
    <TaskList tasks={filterTasks(store.entries,status,search)} documents={documents} onOpen={onOpen}
      onToggle={id => store.update(items => items.map(task => task.id === id ? {...task,done:!task.done} : task))}
      onRemove={id => store.update(items => items.filter(task => task.id !== id))}/>
  </section>;
}
