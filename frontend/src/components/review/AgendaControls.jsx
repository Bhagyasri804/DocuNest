import { localDay } from '../../utils/reviewStorage';
import { shiftDay } from '../../utils/reviewCalendar';
export function AgendaControls({ start, days, onStart, onDays }) {
  return <div className="review-actions">
    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onStart(shiftDay(start,-days))}>Previous period</button>
    <label>Start date <input type="date" value={start} onChange={e => {if(e.target.value) onStart(e.target.value);}}/></label>
    <label>Range <select value={days} onChange={e => onDays(Number(e.target.value))}><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option></select></label>
    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onStart(shiftDay(start,days))}>Next period</button>
    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onStart(localDay())}>Today</button>
  </div>;
}
