export function ActivityControls({ field, onField, days, onDays }) {
  return <div className="extra-actions"><label>Date field <select value={field} onChange={event => onField(event.target.value)}>
    <option value="created_at">Created</option><option value="updated_at">Updated</option>
  </select></label><label>Period <select value={days} onChange={event => onDays(Number(event.target.value))}>
    {[7,30,90,365].map(value => <option key={value} value={value}>Last {value} days</option>)}
  </select></label></div>;
}
