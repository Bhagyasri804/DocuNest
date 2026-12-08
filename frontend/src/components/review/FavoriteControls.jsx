export function FavoriteControls({ query, onQuery, order, onOrder, onAdd, count }) {
  return <div className="extra-actions">
    <button type="button" disabled={!count} onClick={onAdd}>Add {count} selected</button>
    <input aria-label="Filter favorites" placeholder="Filter favorites" value={query} onChange={event => onQuery(event.target.value)}/>
    <label>Sort <select value={order} onChange={event => onOrder(event.target.value)}>
      <option value="recent">Recently added</option><option value="title">Title</option>
    </select></label>
  </div>;
}
