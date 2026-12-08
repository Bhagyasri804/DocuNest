import { SelectionList } from './SelectionList';
import { SelectionToolbar } from './SelectionToolbar';
export function SelectionPanel({ documents, selection }) {
  return <section className="review-section" aria-label="Document selection">
    <h3>Document selection</h3>
    <p>Choose files to compare or export. Selection is limited to the currently visible page and resets when files leave that page.</p>
    <SelectionToolbar selection={selection} total={documents.length}/>
    <SelectionList documents={documents} selection={selection}/>
  </section>;
}
