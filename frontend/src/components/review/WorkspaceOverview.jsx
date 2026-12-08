import { WORKSPACE_SECTIONS } from '../../utils/workspaceSections';
export function WorkspaceOverview({ documents, selection, active, onChange }) {
  const current = WORKSPACE_SECTIONS.find(section => section.id === active);
  return <div className="workspace-overview">
    <div><strong>{current?.label}</strong><p>{current?.description}</p></div>
    <div className="workspace-context">
      <span>{documents.length} visible</span>
      <button type="button" onClick={() => onChange('selection')}>{selection.selected.length} selected</button>
    </div>
  </div>;
}
