import { validDate, localDay } from './reviewStorage';
export const RETENTION_BUCKETS = ['expired', 'soon', 'later', 'missing'];
function dayNumber(date) {
  return Date.parse(date + 'T00:00:00Z') / 86400000;
}
export function retentionRows(documents, horizon = 30, today = localDay()) {
  return documents.map(doc => {
    const date = String(doc.expiry_date || '').slice(0, 10);
    const days = validDate(date) ? dayNumber(date) - dayNumber(today) : null;
    const bucket = days === null ? 'missing' : days < 0 ? 'expired' : days <= horizon ? 'soon' : 'later';
    return { doc, date: days === null ? '' : date, days, bucket };
  }).sort((a,b) => (a.days ?? Infinity) - (b.days ?? Infinity));
}
export function retentionCounts(rows) {
  return Object.fromEntries(RETENTION_BUCKETS.map(bucket => [bucket, rows.filter(row => row.bucket === bucket).length]));
}
export function filterRetention(rows, bucket, category) {
  return rows.filter(row => (bucket === 'all' || row.bucket === bucket) &&
    (category === 'all' || (row.doc.category || 'Uncategorized') === category));
}
export function retentionCategories(rows) {
  return [...new Set(rows.map(row => row.doc.category || 'Uncategorized'))].sort((a,b) => a.localeCompare(b));
}
