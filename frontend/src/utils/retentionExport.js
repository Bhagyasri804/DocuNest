function cell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function retentionCsv(rows) {
  const header = ['Title', 'Category', 'Expiry', 'Days remaining', 'Classification'];
  return [header, ...rows.map(({ doc, date, days, bucket }) => [doc.title, doc.category || 'Uncategorized', date, days, bucket])]
    .map(row => row.map(cell).join(',')).join('\r\n');
}
export function downloadRetention(rows) {
  const blob = new Blob(['\uFEFF', retentionCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'docunest-retention.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
