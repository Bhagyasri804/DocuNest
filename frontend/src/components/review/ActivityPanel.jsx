import { useState } from 'react';
import { activityReport } from '../../utils/activityReport';
import { downloadReport } from '../../utils/reportDownload';
import { ActivityControls } from './ActivityControls';
import { ActivityBars } from './ActivityBars';
import { ActivityList } from './ActivityList';
import './activity.css';
export function ActivityPanel({ documents, onOpen }) {
  const [field, setField] = useState('created_at');
  const [days, setDays] = useState(30);
  const report = activityReport(documents, field, days);
  return <section className="review-section extra-review"><h3>Document activity</h3>
    <p>Metadata timestamps for visible documents, not a complete audit history. Chart dates use UTC.</p>
    <ActivityControls field={field} onField={setField} days={days} onDays={setDays}/>
    <p role="status">{report.rows.length} matching documents · {report.missing} missing dates</p>
    <button type="button" disabled={!report.rows.length} onClick={() => downloadReport('document-activity', ['Title','Date','Category'], report.rows.map(({doc,time}) => [doc.title,new Date(time).toISOString(),doc.category]))}>Export activity</button>
    <ActivityBars groups={report.groups}/><ActivityList rows={report.rows} onOpen={onOpen}/>
    {!report.rows.length && <p>No activity in this period.</p>}
  </section>;
}
