export function FilterSummary({ filter }) {
  return <span className="filter-summary">
    {filter.search ? `Search: ${filter.search}` : 'Any search'} · {filter.category || 'All'}
    {filter.favorite ? ' · Favorites only' : ''} · {filter.sort}
  </span>;
}
