import { useEffect, useState } from 'react';
import { appendFilter, readFilters, saveFilters } from '../utils/savedFilters';
export function useSavedFilters(userId) {
  const [filters, setFilters] = useState(() => readFilters(userId));
  useEffect(() => {
    setFilters(readFilters(userId));
    const sync = event => {
      if (event.key === `docunest_filters_${userId}`) setFilters(readFilters(userId));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [userId]);
  function update(next) {
    saveFilters(userId, next);
    setFilters(next);
  }
  return { filters, add: input => update(appendFilter(filters, input)), remove: id => update(filters.filter(x => x.id !== id)) };
}
