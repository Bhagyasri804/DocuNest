function cell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
export function documentsCsv(documents) {
  const fields = ['title','category','owner_name','approval_status','file_size','created_at','expiry_date'];
  return [fields.map(cell).join(','), ...documents.map(doc => fields.map(field => cell(doc[field])).join(','))].join('\r\n');
}
export function exportDocuments(documents) {
  const url = URL.createObjectURL(new Blob(['\ufeff', documentsCsv(documents)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `docunest-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.append(link);
  try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
