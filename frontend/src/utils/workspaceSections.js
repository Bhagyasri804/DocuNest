export const WORKSPACE_SECTIONS = [
  { id: 'notes', label: 'Notes', group: 'Organize', description: 'Write private document annotations.' },
  { id: 'favorites', label: 'Favorites', group: 'Organize', description: 'Pin frequently used documents.' },
  { id: 'activity', label: 'Activity', group: 'Analyze', description: 'Analyze document timestamps.' },
  { id: 'owners', label: 'Owners', group: 'Analyze', description: 'Review document ownership and storage.' },
  { id: 'approvals', label: 'Approvals', group: 'Analyze', description: 'Filter and export approval statuses.' },
  { id: 'selection', label: 'Selection', group: 'Organize', description: 'Select documents for other review tools.' },
  { id: 'compare', label: 'Compare', group: 'Organize', description: 'Compare metadata and repeated titles.' },
  { id: 'collections', label: 'Collections', group: 'Organize', description: 'Group personal document references.' },
  { id: 'reading', label: 'Reading queue', group: 'Organize', description: 'Track reading progress.' },
  { id: 'tasks', label: 'Checklist', group: 'Plan', description: 'Manage personal review tasks.' },
  { id: 'agenda', label: 'Agenda', group: 'Plan', description: 'See upcoming tasks and expiry dates.' },
  { id: 'retention', label: 'Retention', group: 'Plan', description: 'Review expired and upcoming documents.' },
  { id: 'quality', label: 'Metadata', group: 'Analyze', description: 'Find incomplete document metadata.' },
  { id: 'storage', label: 'Storage', group: 'Analyze', description: 'Analyze visible file sizes.' },
];
export function searchSections(query) {
  const term = query.trim().toLowerCase();
  return WORKSPACE_SECTIONS.filter(section => `${section.label} ${section.group} ${section.description}`.toLowerCase().includes(term));
}
export function sectionGroups(sections) {
  return [...new Set(sections.map(section => section.group))].map(group => ({ group, sections: sections.filter(section => section.group === group) }));
}
