import { formatStorage } from '../../utils/storageReport';
export function StorageGroups({ rows, active, onSelect }) {
  return <div className="storage-groups">
    {rows.map(row => <button type="button" key={row.name} aria-pressed={row.name === active}
      onClick={() => onSelect(row.name === active ? '' : row.name)}>
      <span><strong>{row.name}</strong><small>{row.count} files · {formatStorage(row.bytes)}</small></span>
      <progress max={100} value={row.percent} aria-label={`${row.name} share of storage`} />
      <small>{row.percent.toFixed(1)}%</small>
    </button>)}
  </div>;
}
