import { useState } from 'react';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { storageKey } from '../../utils/reviewStorage';
import { validQueueEntry, enqueue, updateQueue, queueRows, QUEUE_LIMIT } from '../../utils/readingQueue';
import { QueueStats } from './QueueStats';
import { QueueFilters } from './QueueFilters';
import { QueueList } from './QueueList';
import './queue.css';
export function ReadingQueuePanel({ userId, documents, selection, onOpen }) {
  const store = useReviewStorage(storageKey(userId, 'reading'), validQueueEntry);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('oldest');
  const [error, setError] = useState('');
  function add() {
    try {
      store.update(entries => enqueue(entries, selection.selected.map(doc => doc.id)));
      setError('');
    } catch (err) { setError(err.message); }
  }
  return <section className="review-section">
    <h3>Reading queue</h3>
    <p>Track personal reading progress locally without modifying the document approval status.</p>
    <QueueStats entries={store.entries} />
    <div className="review-actions">
      <button type="button" disabled={!selection.selected.length || store.entries.length >= QUEUE_LIMIT} onClick={add}>Queue selected documents</button>
      <button type="button" disabled={!store.entries.some(entry => entry.status === 'finished')}
        onClick={() => { if (window.confirm('Remove finished references?')) store.update(entries => entries.filter(entry => entry.status !== 'finished')); }}>Clear finished</button>
    </div>
    <QueueFilters status={status} search={search} sort={sort} onStatus={setStatus} onSearch={setSearch} onSort={setSort} />
    {(error || store.error) && <p role="alert">{error || store.error}</p>}
    <QueueList rows={queueRows(store.entries, documents, status, search, sort)} onOpen={onOpen}
      onStatus={(id, next) => store.update(entries => updateQueue(entries, id, next))}
      onRemove={id => store.update(entries => entries.filter(entry => entry.id !== id))} />
  </section>;
}
