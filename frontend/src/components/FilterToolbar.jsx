export function FilterToolbar({ sort, onSort, pageSize, onPageSize, onReset }) {
  return <div className="tool-row" aria-label="Document display options">
    <label>Sort all results <select value={sort} onChange={e => onSort(e.target.value)}>
      <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
      <option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option>
      <option value="size-asc">Smallest first</option><option value="size-desc">Largest first</option>
      <option value="updated">Recently updated</option>
    </select></label>
    <label>Per page <select value={pageSize} onChange={e => onPageSize(Number(e.target.value))}>
      {[12,24,48].map(size => <option key={size}>{size}</option>)}
    </select></label>
    <button className="btn" onClick={onReset}>Reset filters</button>
  </div>;
}
