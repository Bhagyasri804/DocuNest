import { findSimilarTitles } from '../../utils/reviewDuplicates';
export function DuplicateTitles({ documents, onOpen }) {
  const groups = findSimilarTitles(documents);
  return <div className="review-section">
    <h4>Repeated titles on this page</h4>
    <p>Matching titles are not proof that file contents are identical.</p>
    {!groups.length ? <p>No repeated titles detected.</p> : groups.map(group => <div className="review-duplicate" key={group[0].id}>
      <strong>{group[0].title} ({group.length})</strong>
      {group.map(doc => <button key={doc.id} type="button" className="review-link" onClick={() => onOpen(doc.id)}>
        #{doc.id} · {doc.owner_name || 'Unknown owner'} · {doc.category || 'Uncategorized'}
      </button>)}
    </div>)}
  </div>;
}
