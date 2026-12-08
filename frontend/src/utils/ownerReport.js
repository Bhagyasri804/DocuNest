import { bytesOf } from './storageReport';
export function ownerReport(documents, query = '') {
  const groups = new Map();
  const term = query.trim().toLowerCase();
  for (const doc of documents) {
    const name = doc.owner_name || 'Unknown owner';
    if (!name.toLowerCase().includes(term)) continue;
    const key = String(doc.owner_id ?? name);
    const row = groups.get(key) || { key, name, count: 0, bytes: 0, documents: [] };
    row.count++;
    row.bytes += bytesOf(doc);
    row.documents.push(doc);
    groups.set(key,row);
  }
  return [...groups.values()].sort((a,b) => b.count-a.count || a.name.localeCompare(b.name));
}
