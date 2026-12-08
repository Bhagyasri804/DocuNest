export function validFavorite(item) {
  return item && typeof item.id === 'string' && typeof item.added === 'string';
}
export function addFavorites(items, ids) {
  const map = new Map(items.map(item => [item.id, item]));
  for (const id of ids.map(String)) {
    if (!map.has(id)) map.set(id, { id, added: new Date().toISOString() });
  }
  if (map.size > 2000) throw new Error('Favorite limit reached.');
  return [...map.values()];
}
export function favoriteRows(items, documents, query, order) {
  const index = new Map(documents.map(doc => [String(doc.id), doc]));
  const term = query.trim().toLowerCase();
  const rows = items.map(item => ({ ...item, doc: index.get(item.id) }));
  return rows.filter(row => `${row.doc?.title || ''} ${row.id}`.toLowerCase().includes(term)).sort((a,b) => order === 'title'
    ? String(a.doc?.title || a.id).localeCompare(String(b.doc?.title || b.id)) : b.added.localeCompare(a.added));
}
