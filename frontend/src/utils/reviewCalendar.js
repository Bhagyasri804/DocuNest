import { localDay, validDate } from './reviewStorage';
export function shiftDay(day, amount) {
  if (!validDate(day)) return '';
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate()+amount);
  return localDay(date);
}
export function expiryDay(value) {
  const day = String(value || '').slice(0,10);
  return validDate(day) ? day : '';
}
export function buildAgenda(documents, tasks, start, days) {
  const end = shiftDay(start,days-1);
  const events = [];
  for (const doc of documents) {
    const date = expiryDay(doc.expiry_date);
    if (date && date >= start && date <= end) events.push({id:`doc-${doc.id}`, date, type:'Expiry', title:doc.title, documentId:doc.id});
  }
  for (const task of tasks) {
    if (!task.done && task.due && task.due >= start && task.due <= end) events.push({id:`task-${task.id}`,date:task.due,type:'Task',title:task.title,documentId:task.documentId});
  }
  return events.sort((a,b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
export function groupAgenda(events) {
  const groups = new Map();
  for (const event of events) groups.set(event.date,[...(groups.get(event.date)||[]),event]);
  return [...groups.entries()];
}
