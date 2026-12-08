import { useState } from 'react';
import { useReviewSelection } from '../../hooks/useReviewSelection';
import { ReviewTabs } from './ReviewTabs';
import { SelectionPanel } from './SelectionPanel';
import { ComparisonPanel } from './ComparisonPanel';
import { TaskPanel } from './TaskPanel';
import { AgendaPanel } from './AgendaPanel';
import { QualityPanel } from './QualityPanel';
import './selection.css';
import './comparison.css';
import './agenda.css';
import './review.css';
export function ReviewWorkspace({ userId, documents, onOpen }) {
  const [active,setActive] = useState('selection');
  const [expanded,setExpanded] = useState(false);
  const selection = useReviewSelection(documents);
  return <details className="workspace-tool review-workspace" open={expanded} onToggle={event=>setExpanded(event.currentTarget.open)}>
    <summary>Review workspace</summary>
    {expanded && <><ReviewTabs active={active} onChange={setActive}/>
      {active==='selection' && <SelectionPanel documents={documents} selection={selection}/>}
      {active==='compare' && <ComparisonPanel selected={selection.selected} documents={documents} onOpen={onOpen}/>}
      {active==='tasks' && <TaskPanel key={userId} userId={userId} documents={documents} onOpen={onOpen}/>}
      {active==='agenda' && <AgendaPanel key={userId} userId={userId} documents={documents} onOpen={onOpen}/>}
      {active==='quality' && <QualityPanel documents={documents} onOpen={onOpen}/>}
    </>}
  </details>;
}
