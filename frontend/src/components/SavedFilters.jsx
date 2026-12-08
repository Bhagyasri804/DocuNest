import { useState } from 'react';
import { useSavedFilters } from '../hooks/useSavedFilters';
import { FilterSummary } from './FilterSummary';
export function SavedFilters({ userId, current, onApply }) {
  const { filters, add, remove } = useSavedFilters(userId);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  function perform(action) {
    try { action(); setError(''); } catch (e) { setError(e.message); }
  }
  return <section className="workspace-tool">
    <h3>Saved searches</h3>
    <p>Keep your current filters for the next time you sign in on this browser.</p>
    <form className="tool-row" onSubmit={event => { event.preventDefault(); perform(() => { add({ ...current, name }); setName(''); }); }}>
      <input aria-label="Saved search name" value={name} onChange={e => setName(e.target.value)} maxLength={60} placeholder="Search name" required />
      <button type="submit" className="btn btn-primary">Save current filters</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {!filters.length && <p>No saved searches yet.</p>}
    <ul className="tool-list">{filters.map(filter => <li key={filter.id}>
      <div><strong>{filter.name}</strong><FilterSummary filter={filter} /></div>
      <div className="tool-row"><button className="btn" onClick={() => onApply(filter)}>Apply</button><button className="btn" onClick={() => perform(() => remove(filter.id))}>Remove</button></div>
    </li>)}</ul>
  </section>;
}
