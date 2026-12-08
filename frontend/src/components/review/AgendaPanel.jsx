import { useState } from 'react';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { localDay, storageKey } from '../../utils/reviewStorage';
import { validTask } from '../../utils/reviewTasks';
import { buildAgenda, shiftDay } from '../../utils/reviewCalendar';
import { downloadAgenda } from '../../utils/reviewIcs';
import { AgendaControls } from './AgendaControls';
import { AgendaList } from './AgendaList';
export function AgendaPanel({ userId, documents, onOpen }) {
  const [start,setStart] = useState(localDay);
  const [days,setDays] = useState(14);
  const {entries:tasks} = useReviewStorage(storageKey(userId,'tasks'),validTask);
  const events = buildAgenda(documents,tasks,start,days);
  return <section className="review-section">
    <h3>Review agenda</h3><p>Includes expiry dates from the current document page and unfinished personal tasks. Exported calendars contain event titles; no automatic reminders are sent.</p>
    <AgendaControls start={start} days={days} onStart={setStart} onDays={setDays}/>
    <div className="review-actions"><span role="status">{start} to {shiftDay(start,days-1)} · {events.length} events</span>
      <button className="btn btn-secondary btn-sm" type="button" disabled={!events.length} onClick={() => downloadAgenda(events)}>Export calendar (.ics)</button>
    </div>
    <AgendaList events={events} documents={documents} onOpen={onOpen}/>
  </section>;
}
