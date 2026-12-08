export function normalizeTitle(title) {
  return String(title ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
}
export function findSimilarTitles(documents) {
  const groups = new Map();
  for (const doc of documents) {
    const key = normalizeTitle(doc.title);
    if (!key) continue;
    const group = groups.get(key) || [];
    group.push(doc);
    groups.set(key, group);
  }
  return [...groups.values()].filter(group => group.length > 1)
    .sort((a, b) => b.length - a.length);
}
