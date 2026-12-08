export function ExpiryQueue({ upcoming, onOpen }) {
  return <section><h4>Upcoming expiry dates</h4>
    {!upcoming.length && <p>No documents on this page expire in the next 30 days.</p>}
    <ul className="tool-list">{upcoming.map(doc => <li key={doc.id}>
      <button className="btn" onClick={() => onOpen(doc.id)}>{doc.title}</button>
      <span>{doc.days === 0 ? 'Today' : `${doc.days} day${doc.days === 1 ? '' : 's'}`}</span>
    </li>)}</ul>
  </section>;
}
