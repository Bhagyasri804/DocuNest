import { useState } from 'react';
import { ComparisonTable } from './ComparisonTable';
import { DuplicateTitles } from './DuplicateTitles';
export function ComparisonPanel({ selected, documents, onOpen }) {
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const compared = selected.slice(0, 4);
  return <section className="review-section">
    <h3>Compare documents</h3>
    {compared.length < 2 ? <p>Select at least two documents in the Selection tab.</p> : <>
      <label className="review-inline"><input type="checkbox" checked={differencesOnly}
        onChange={event => setDifferencesOnly(event.target.checked)}/> Show differences only</label>
      {selected.length > 4 && <p>Showing the first four selected documents in page order.</p>}
      <ComparisonTable documents={compared} differencesOnly={differencesOnly} onOpen={onOpen}/>
    </>}
    <DuplicateTitles documents={documents} onOpen={onOpen}/>
  </section>;
}
