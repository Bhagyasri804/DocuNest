import { useState } from 'react';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { storageKey } from '../../utils/reviewStorage';
import { validCollection, createCollection, changeMembers, COLLECTION_LIMIT } from '../../utils/collections';
import { CollectionForm } from './CollectionForm';
import { CollectionList } from './CollectionList';
import { CollectionMembers } from './CollectionMembers';
import './collections.css';
export function CollectionsPanel({ userId, documents, selection, onOpen }) {
  const store = useReviewStorage(storageKey(userId, 'collections'), validCollection);
  const [activeId, setActiveId] = useState('');
  const [error, setError] = useState('');
  const active = store.entries.find(item => item.id === activeId) || store.entries[0];
  function create(name) {
    try {
      const item = createCollection(name, store.entries);
      if (!store.update(items => [...items, item])) return false;
      setActiveId(item.id);
      setError('');
      return true;
    } catch (err) { setError(err.message); return false; }
  }
  function change(ids, add) {
    try {
      store.update(items => items.map(item => item.id === active.id ? changeMembers(item, ids, add) : item));
      setError('');
    } catch (err) { setError(err.message); }
  }
  return <section className="review-section">
    <h3>Personal collections</h3>
    <p>Organize document references in this browser. Collections do not change server permissions.</p>
    <CollectionForm onCreate={create} disabled={store.entries.length >= COLLECTION_LIMIT} />
    {(error || store.error) && <p role="alert">{error || store.error}</p>}
    <CollectionList items={store.entries} activeId={active?.id} onSelect={setActiveId} />
    {active && <CollectionMembers collection={active} documents={documents} selected={selection.selected.map(doc => doc.id)}
      onChange={change} onOpen={onOpen} onDelete={() => store.update(items => items.filter(item => item.id !== active.id))} />}
  </section>;
}
