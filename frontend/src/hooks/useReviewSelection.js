import { useState, useEffect } from 'react';
import { toggleSelection, selectVisible, selectedDocuments, reconcileSelection } from '../utils/reviewSelection';
export function useReviewSelection(documents) {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    setIds(previous => {
      const next = reconcileSelection(previous, documents);
      return next.length === previous.length ? previous : next;
    });
  }, [documents]);
  return {
    ids,
    selected: selectedDocuments(documents, ids),
    toggle: id => setIds(previous => toggleSelection(previous, id)),
    selectAll: () => setIds(previous => selectVisible(previous, documents)),
    clear: () => setIds([])
  };
}
