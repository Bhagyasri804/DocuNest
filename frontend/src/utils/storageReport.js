export function fileKind(doc) {
  const name = String(doc.file_name || doc.filename || doc.original_name || doc.title || '');
  const extension = name.match(/\.([a-z0-9]{1,12})$/i)?.[1]?.toLowerCase();
  if (extension) return extension.toUpperCase();
  const mime = String(doc.mime_type || doc.file_type || '').split('/').pop();
  return mime ? mime.toUpperCase() : 'UNKNOWN';
}
export function bytesOf(doc) {
  const size = Number(doc.file_size);
  return Number.isFinite(size) && size >= 0 ? size : 0;
}
export function formatStorage(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) { value /= 1024; index++; }
  return `${value.toFixed(1)} ${units[index]}`;
}
export function storageReport(documents, grouping) {
  const groups = new Map();
  const total = documents.reduce((sum, doc) => sum + bytesOf(doc), 0);
  for (const doc of documents) {
    const name = grouping === 'category' ? doc.category || 'Uncategorized' : fileKind(doc);
    const group = groups.get(name) || { name, count: 0, bytes: 0 };
    group.count++;
    group.bytes += bytesOf(doc);
    groups.set(name, group);
  }
  const rows = [...groups.values()].map(group => ({ ...group, percent: total ? group.bytes / total * 100 : 0 }));
  return { total, rows: rows.sort((a,b) => b.bytes - a.bytes || a.name.localeCompare(b.name)),
    largest: [...documents].sort((a,b) => bytesOf(b) - bytesOf(a)) };
}
