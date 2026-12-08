import { MAX_SELECTION } from '../../utils/reviewSelection';
import { exportDocuments } from '../../utils/exportDocuments';
export function SelectionToolbar({ selection, total }) {
  return <div className="review-actions">
    <span role="status">{selection.selected.length} selected of {total} on this page</span>
    <button type="button" className="btn btn-secondary btn-sm" onClick={selection.selectAll}
      disabled={selection.ids.length >= Math.min(total, MAX_SELECTION)}>Select page</button>
    <button type="button" className="btn btn-secondary btn-sm" onClick={selection.clear}
      disabled={!selection.ids.length}>Clear</button>
    <button type="button" className="btn btn-secondary btn-sm" disabled={!selection.selected.length}
      onClick={() => exportDocuments(selection.selected)}>Export selection</button>
  </div>;
}
