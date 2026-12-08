import { reviewId } from './reviewStorage';
export const NOTE_LIMIT = 500;
export const NOTE_LENGTH = 2000;
export function validNote(note) {
  return note && typeof note.id === 'string' && typeof note.documentId === 'string' &&
    typeof note.text === 'string' && note.text.length > 0 && note.text.length <= NOTE_LENGTH &&
    typeof note.updated === 'string';
}
export function saveNote(entries, documentId, text, id) {
  const clean = text.trim();
  if (!clean || clean.length > NOTE_LENGTH) throw new Error('Enter a note of 1–2000 characters.');
  if (!documentId) throw new Error('Choose a document.');
  const existing = entries.find(note => note.id === id);
  if (id && !existing) throw new Error('This note no longer exists.');
  if (!existing && entries.length >= NOTE_LIMIT) throw new Error('Note limit reached.');
  const note = { id: existing?.id || reviewId(), documentId: String(documentId), text: clean, updated: new Date().toISOString() };
  return [note, ...entries.filter(item => item.id !== note.id)];
}
export function searchNotes(notes, documents, query) {
  const titles = new Map(documents.map(doc => [String(doc.id), doc.title]));
  const term = query.trim().toLowerCase();
  return notes.filter(note => `${titles.get(note.documentId) || ''} ${note.text}`.toLowerCase().includes(term));
}
