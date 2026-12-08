import { formatFileSize } from './formatFileSize';
function dateLabel(value) {
  if (!value) return 'Not set';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Unknown' : parsed.toLocaleDateString();
}
export const comparisonFields = [
  { key: 'category', label: 'Category', read: d => d.category || 'Uncategorized' },
  { key: 'owner', label: 'Owner', read: d => d.owner_name || 'Unknown' },
  { key: 'status', label: 'Approval', read: d => d.approval_status || 'DRAFT' },
  { key: 'size', label: 'File size', read: d => d.file_size == null ? 'Unknown' : formatFileSize(Number(d.file_size)) },
  { key: 'version', label: 'Version', read: d => String(d.version ?? 1) },
  { key: 'created', label: 'Created', read: d => dateLabel(d.created_at) },
  { key: 'expiry', label: 'Expiry', read: d => dateLabel(d.expiry_date) },
  { key: 'tags', label: 'Tags', read: d => [...(Array.isArray(d.tags) ? d.tags : [])].sort().join(', ') || 'None' },
  { key: 'permission', label: 'Access', read: d => d.access_permission || 'Unknown' }
];
export function compareDocuments(documents, differencesOnly = false) {
  return comparisonFields.map(field => {
    const values = documents.map(field.read);
    return { key: field.key, label: field.label, values, different: new Set(values).size > 1 };
  }).filter(row => !differencesOnly || row.different);
}
