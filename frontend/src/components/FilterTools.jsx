import { SavedFilters } from './SavedFilters';
import { FilterToolbar } from './FilterToolbar';
export function FilterTools({ userId, current, onApply, pageSize, onPageSize }) {
  return <details className="workspace-tool">
    <summary>Search and display options</summary>
    <FilterToolbar sort={current.sort} onSort={sort => onApply({ ...current, sort })} pageSize={pageSize} onPageSize={onPageSize} onReset={() => onApply({ search: '', category: 'All', favorite: false, sort: 'newest' })} />
    <SavedFilters userId={userId} current={current} onApply={onApply} />
  </details>;
}
