import { groupAgenda } from '../../utils/reviewCalendar';
export function AgendaList({ events, documents, onOpen }) {
  if (!events.length) return <p>No deadlines in this period.</p>;
  return <div className="review-agenda">{groupAgenda(events).map(([date,items]) => <section key={date}>
    <h4>{date}</h4><ul className="review-items">{items.map(event => {
      const doc = documents.find(item => String(item.id) === String(event.documentId));
      return <li key={event.id}><small>{event.type}</small><strong>{event.title}</strong>
        {doc && <button type="button" className="review-link" onClick={() => onOpen(doc.id)}>Open document</button>}
      </li>;
    })}</ul>
  </section>)}</div>;
}
