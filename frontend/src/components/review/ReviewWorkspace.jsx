import { NotesPanel } from './NotesPanel';
import { FavoritesPanel } from './FavoritesPanel';
import { ActivityPanel } from './ActivityPanel';
import { OwnersPanel } from './OwnersPanel';
import { ApprovalReportPanel } from './ApprovalReportPanel';
import './notes.css';
import { useState } from 'react';
import { useReviewSelection } from '../../hooks/useReviewSelection';
import { ReviewTabs } from './ReviewTabs';
import { SelectionPanel } from './SelectionPanel';
import { ComparisonPanel } from './ComparisonPanel';
import { TaskPanel } from './TaskPanel';
import { AgendaPanel } from './AgendaPanel';
import { QualityPanel } from './QualityPanel';
import { CollectionsPanel } from './CollectionsPanel';
import { ReadingQueuePanel } from './ReadingQueuePanel';
import { RetentionPanel } from './RetentionPanel';
import { StoragePanel } from './StoragePanel';
import { WorkspaceOverview } from './WorkspaceOverview';
import { WorkspaceSearch } from './WorkspaceSearch';
import './workspaceNavigation.css';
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
    {expanded && <><WorkspaceSearch onChange={setActive}/><ReviewTabs active={active} onChange={setActive}/>
      <WorkspaceOverview documents={documents} selection={selection} active={active} onChange={setActive}/>
      {active==='notes' && <NotesPanel userId={userId} documents={documents} onOpen={onOpen}/>}
      {active==='favorites' && <FavoritesPanel userId={userId} documents={documents} selection={selection} onOpen={onOpen}/>}
      {active==='activity' && <ActivityPanel documents={documents} onOpen={onOpen}/>}
      {active==='owners' && <OwnersPanel documents={documents} onOpen={onOpen}/>}
      {active==='approvals' && <ApprovalReportPanel documents={documents} onOpen={onOpen}/>}
      {active==='selection' && <SelectionPanel documents={documents} selection={selection}/>}
      {active==='compare' && <ComparisonPanel selected={selection.selected} documents={documents} onOpen={onOpen}/>}
      {active==='tasks' && <TaskPanel key={userId} userId={userId} documents={documents} onOpen={onOpen}/>}
      {active==='agenda' && <AgendaPanel key={userId} userId={userId} documents={documents} onOpen={onOpen}/>}
      {active==='collections' && <CollectionsPanel userId={userId} documents={documents} selection={selection} onOpen={onOpen}/>}
      {active==='reading' && <ReadingQueuePanel userId={userId} documents={documents} selection={selection} onOpen={onOpen}/>}
      {active==='retention' && <RetentionPanel documents={documents} onOpen={onOpen}/>}
      {active==='storage' && <StoragePanel documents={documents} onOpen={onOpen}/>}
      {active==='quality' && <QualityPanel documents={documents} onOpen={onOpen}/>}
    </>}
  </details>;
}
