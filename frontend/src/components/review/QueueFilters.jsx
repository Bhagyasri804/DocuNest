export function QueueFilters({ status, search, sort, onStatus, onSearch, onSort }) {
  return <div className="review-form">
    <label>Reading status
      <select value={status} onChange={event => onStatus(event.target.value)}>
        <option value="all">All</option><option value="waiting">Waiting</option>
        <option value="reading">Reading</option><option value="finished">Finished</option>
      </select>
    </label>
    <label>Search visible titles<input value={search} onChange={event => onSearch(event.target.value)} /></label>
    <label>Order<select value={sort} onChange={event => onSort(event.target.value)}>
      <option value="oldest">Oldest added</option><option value="recent">Recently updated</option>
    </select></label>
  </div>;
}
