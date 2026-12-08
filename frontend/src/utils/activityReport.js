export function activityReport(documents, field, days, now = new Date()) {
  const end = now.getTime();
  const start = end - days * 86400000;
  const groups = new Map();
  const rows = [];
  let missing = 0;
  for (const doc of documents) {
    const time = doc[field] ? Date.parse(doc[field]) : NaN;
    if (!Number.isFinite(time)) { missing++; continue; }
    if (time < start || time > end) continue;
    const day = new Date(time).toISOString().slice(0,10);
    groups.set(day, (groups.get(day) || 0) + 1);
    rows.push({ doc, time, day });
  }
  return { missing, rows: rows.sort((a,b) => b.time - a.time), groups: [...groups].sort(([a],[b]) => a.localeCompare(b)) };
}
