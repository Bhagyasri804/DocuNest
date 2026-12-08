export function inspectDocument(doc) {
  const issues = [];
  if (!String(doc.title || '').trim()) issues.push('Missing title');
  if (!String(doc.description || '').trim()) issues.push('Missing description');
  if (!String(doc.category || '').trim() || doc.category === 'Uncategorized') issues.push('Missing category');
  if (!Array.isArray(doc.tags) || !doc.tags.length) issues.push('No tags');
  if (!doc.expiry_date) issues.push('No expiry date');
  return { doc, issues, completeness: Math.round((5-issues.length)/5*100) };
}
export function qualityReport(documents) {
  const rows = documents.map(inspectDocument).sort((a,b) => a.completeness-b.completeness);
  const counts = new Map();
  for (const row of rows) for (const issue of row.issues) counts.set(issue,(counts.get(issue)||0)+1);
  return {rows, counts:[...counts.entries()].sort((a,b)=>b[1]-a[1]),
    average: rows.length ? Math.round(rows.reduce((sum,row)=>sum+row.completeness,0)/rows.length) : null};
}
