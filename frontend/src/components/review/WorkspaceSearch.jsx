import { useState } from 'react';
import { searchSections } from '../../utils/workspaceSections';
export function WorkspaceSearch({ onChange }) {
  const [query, setQuery] = useState('');
  const matches = searchSections(query);
  function choose(id) {
    onChange(id);
    setQuery('');
  }
  return <div className="workspace-search">
    <label>Find a review tool<input type="search" value={query} placeholder="Collections, expiry, storage…"
      onChange={event => setQuery(event.target.value)} /></label>
    {query.trim() && <div className="workspace-search-results">
      {!matches.length && <p>No matching tools.</p>}
      {matches.map(section => <button type="button" key={section.id} onClick={() => choose(section.id)}>
        <strong>{section.label}</strong><small>{section.description}</small>
      </button>)}
    </div>}
  </div>;
}
