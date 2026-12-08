import { WORKSPACE_SECTIONS, sectionGroups } from '../../utils/workspaceSections';
export function ReviewTabs({ active, onChange }) {
  return <nav className="review-tabs grouped-review-tabs" aria-label="Review workspace sections">
    {sectionGroups(WORKSPACE_SECTIONS).map(({ group, sections }) => <div className="workspace-tab-group" key={group}>
      <span>{group}</span>
      <div>{sections.map(({ id, label }) => <button key={id} type="button" aria-pressed={id === active}
        onClick={() => onChange(id)}>{label}</button>)}</div>
    </div>)}
  </nav>;
}
