export function CollectionList({ items, activeId, onSelect }) {
  return <div className="collection-list" aria-label="Personal collections">
    {items.length === 0 && <p>Create a collection to organize related documents.</p>}
    {items.map(item => <button type="button" key={item.id}
      aria-pressed={item.id === activeId} onClick={() => onSelect(item.id)}>
      <strong>{item.name}</strong>
      <small>{item.members.length} saved references</small>
    </button>)}
  </div>;
}
