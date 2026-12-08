export function documentInsights(documents, now = new Date()) {
  const counts = { total: documents.length, bytes: 0, expired: 0, expiring: 0, favorites: 0, approved: 0 };
  const categories = new Map();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = [];
  for (const doc of documents) {
    counts.bytes += Math.max(0, Number(doc.file_size) || 0);
    if (doc.is_favorite) counts.favorites++;
    if (doc.approval_status === 'APPROVED') counts.approved++;
    const category = doc.category || 'Uncategorized';
    categories.set(category, (categories.get(category) || 0) + 1);
    if (!doc.expiry_date) continue;
    const date = new Date(String(doc.expiry_date).slice(0,10) + 'T00:00:00');
    if (!Number.isFinite(date.getTime())) continue;
    const days = Math.round((date - today) / 86400000);
    if (days < 0) counts.expired++;
    else if (days <= 30) { counts.expiring++; upcoming.push({ ...doc, days }); }
  }
  return { counts, categories: [...categories].sort((a,b) => b[1]-a[1]), upcoming: upcoming.sort((a,b) => a.days-b.days) };
}
