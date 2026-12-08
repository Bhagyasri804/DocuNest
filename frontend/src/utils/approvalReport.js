export function approvalReport(documents, status, query) {
  const term = query.trim().toLowerCase();
  const counts = new Map();
  const rows = [];
  for (const doc of documents) {
    const state = String(doc.approval_status || 'unknown').toLowerCase();
    counts.set(state, (counts.get(state) || 0) + 1);
    if (status !== 'all' && state !== status) continue;
    if (!`${doc.title || ''} ${doc.owner_name || ''}`.toLowerCase().includes(term)) continue;
    rows.push({ doc, state });
  }
  return { counts: [...counts].sort(([a],[b]) => a.localeCompare(b)), rows };
}
