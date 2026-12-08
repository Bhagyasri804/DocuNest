import { reviewId, validDate } from './reviewStorage';
export const TASK_LIMIT = 100;
export const PRIORITIES = ['low', 'normal', 'high'];
export function validTask(task) {
  return Boolean(task && typeof task.id === 'string' && typeof task.title === 'string' && task.title.length <= 120 &&
    PRIORITIES.includes(task.priority) && typeof task.done === 'boolean' &&
    (task.due === '' || validDate(task.due)) && typeof task.documentId === 'string');
}
export function createTask(input) {
  const title = String(input.title || '').trim();
  if (!title || title.length > 120) throw new Error('Enter a task of 1–120 characters.');
  if (input.due && !validDate(input.due)) throw new Error('Choose a valid due date.');
  if (!PRIORITIES.includes(input.priority)) throw new Error('Choose a priority.');
  return { id: reviewId(), title, priority: input.priority, due: input.due || '', done: false,
    documentId: String(input.documentId || '') };
}
export function filterTasks(tasks, status, search) {
  const query = search.trim().toLowerCase();
  return tasks.filter(task => (status === 'all' || (status === 'done' ? task.done : !task.done)) &&
    task.title.toLowerCase().includes(query)).sort((a,b) => Number(a.done)-Number(b.done) ||
      (a.due || '9999').localeCompare(b.due || '9999') || PRIORITIES.indexOf(b.priority)-PRIORITIES.indexOf(a.priority));
}
