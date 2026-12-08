export const MAX_SELECTION = 50;
export function toggleSelection(ids, id) {
  const key = String(id);
  if (ids.includes(key)) return ids.filter(value => value !== key);
  return ids.length < MAX_SELECTION ? [...ids, key] : ids;
}
export function selectVisible(ids, documents) {
  return [...new Set([...ids, ...documents.map(doc => String(doc.id))])].slice(0, MAX_SELECTION);
}
export function selectedDocuments(documents, ids) {
  const wanted = new Set(ids);
  return documents.filter(doc => wanted.has(String(doc.id)));
}
export function reconcileSelection(ids, documents) {
  const available = new Set(documents.map(doc => String(doc.id)));
  return ids.filter(id => available.has(id));
}
