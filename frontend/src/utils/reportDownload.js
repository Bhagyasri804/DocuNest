export function safeCell(value) {
  const raw = String(value ?? '');
  const text = /^[\s]*[=+@-]/.test(raw) || /^[\t\r\n]/.test(raw) ? `'${raw}` : raw;
  return `"${text.replace(/"/g, '""')}"`;
}
export function makeCsv(headers, rows) {
  return [headers, ...rows].map(row => row.map(safeCell).join(',')).join('\r\n');
}
export function downloadReport(name, headers, rows) {
  const blob = new Blob(['\ufeff', makeCsv(headers, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.csv`;
  document.body.append(link);
  try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
