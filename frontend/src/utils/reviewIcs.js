function escapeText(text) {
  return String(text).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g, match => '\\'+match);
}
function stamp(date) { return date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''); }
export function agendaIcs(events, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DocuNest//Review Agenda//EN','CALSCALE:GREGORIAN'];
  for (const event of events) {
    lines.push('BEGIN:VEVENT',`UID:${escapeText(event.id)}-${event.date}@docunest.local`,
      `DTSTAMP:${stamp(now)}`,`DTSTART;VALUE=DATE:${event.date.replace(/-/g,'')}`,
      `SUMMARY:${escapeText(`${event.type}: ${event.title}`)}`,'END:VEVENT');
  }
  return [...lines,'END:VCALENDAR',''].join('\r\n');
}
export function downloadAgenda(events) {
  const url = URL.createObjectURL(new Blob([agendaIcs(events)],{type:'text/calendar;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url; a.download = 'docunest-agenda.ics';
  document.body.append(a);
  try { a.click(); } finally { a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000); }
}
