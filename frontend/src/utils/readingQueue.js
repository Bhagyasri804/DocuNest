export const QUEUE_LIMIT = 200;
export const QUEUE_STATES = ['waiting', 'reading', 'finished'];
export function validQueueEntry(entry) {
  return !!entry && typeof entry.id === 'string' && QUEUE_STATES.includes(entry.status) &&
    Number.isFinite(entry.addedAt) && Number.isFinite(entry.updatedAt);
}
export function enqueue(entries, ids, now = Date.now()) {
  const result = [...entries];
  const existing = new Set(entries.map(entry => entry.id));
  for (const id of ids.map(String)) {
    if (existing.has(id)) continue;
    if (result.length >= QUEUE_LIMIT) throw new Error('Reading queue limit reached.');
    result.push({ id, status: 'waiting', addedAt: now, updatedAt: now });
    existing.add(id);
  }
  return result;
}
export function updateQueue(entries, id, status, now = Date.now()) {
  if (!QUEUE_STATES.includes(status)) throw new Error('Unknown reading status.');
  return entries.map(entry => entry.id === id ? { ...entry, status, updatedAt: now } : entry);
}
export function queueRows(entries, documents, status, search, sort) {
  const docs = new Map(documents.map(doc => [String(doc.id), doc]));
  const term = search.trim().toLowerCase();
  const rows = entries.map(entry => ({ ...entry, doc: docs.get(entry.id) }));
  return rows.filter(row => (status === 'all' || row.status === status) &&
    (!term || (row.doc?.title || '').toLowerCase().includes(term)))
    .sort((a,b) => sort === 'recent' ? b.updatedAt - a.updatedAt : a.addedAt - b.addedAt);
}
export function queueCounts(entries) {
  return Object.fromEntries(QUEUE_STATES.map(status => [status, entries.filter(entry => entry.status === status).length]));
}
