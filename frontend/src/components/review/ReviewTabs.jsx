const tabs = [['selection','Selection'],['compare','Compare'],['tasks','Checklist'],['agenda','Agenda'],['quality','Metadata']];
export function ReviewTabs({ active, onChange }) {
  return <nav className="review-tabs" aria-label="Review workspace sections">
    {tabs.map(([key,label]) => <button key={key} type="button" aria-pressed={key===active} onClick={()=>onChange(key)}>{label}</button>)}
  </nav>;
}
