import { useState, useEffect, useCallback } from 'react';
import { readReviewStorage, writeReviewStorage } from '../utils/reviewStorage';
export function useReviewStorage(key, validate) {
  const [entries, setEntries] = useState(() => readReviewStorage(key, validate));
  const [error, setError] = useState('');
  useEffect(() => {
    const sync = event => {
      if (event.key === key || event.key === null) setEntries(readReviewStorage(key, validate));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, validate]);
  const update = useCallback(transform => {
    const latest = readReviewStorage(key, validate);
    const next = transform(latest);
    if (!writeReviewStorage(key, next)) {
      setError('Browser storage is unavailable or full. Changes were not saved.');
      return false;
    }
    setEntries(next);
    setError('');
    return true;
  }, [key, validate]);
  return { entries, update, error };
}
