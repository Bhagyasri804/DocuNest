import { formatStorage } from '../../utils/storageReport';
export function OwnerTable({ rows, active, onSelect }) {
  return <div className="report-table"><table><thead><tr><th>Owner</th><th>Documents</th><th>Size</th></tr></thead>
    <tbody>{rows.map(row => <tr key={row.key}><td><button type="button" aria-pressed={active === row.key} onClick={() => onSelect(row.key)}>{row.name}</button></td>
      <td>{row.count}</td><td>{formatStorage(row.bytes)}</td></tr>)}</tbody></table></div>;
}
