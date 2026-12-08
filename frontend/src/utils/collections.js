import { reviewId } from './reviewStorage';
export const COLLECTION_LIMIT = 30;
export const MEMBER_LIMIT = 200;
export function validCollection(item) {
  return !!item && typeof item.id === 'string' && typeof item.name === 'string' &&
    item.name.length > 0 && item.name.length <= 60 && Array.isArray(item.members) &&
    item.members.length <= MEMBER_LIMIT && item.members.every(id => typeof id === 'string');
}
export function createCollection(name, existing) {
  name = name.trim();
  if (!name || name.length > 60) throw new Error('Enter a collection name of 1–60 characters.');
  if (existing.length >= COLLECTION_LIMIT) throw new Error('Collection limit reached.');
  if (existing.some(item => item.name.toLowerCase() === name.toLowerCase())) {
    throw new Error('A collection with this name already exists.');
  }
  return { id: reviewId(), name, members: [] };
}
export function changeMembers(collection, ids, add) {
  const members = new Set(collection.members);
  for (const id of ids.map(String)) {
    if (add) members.add(id);
    else members.delete(id);
  }
  if (members.size > MEMBER_LIMIT) throw new Error('Collection member limit reached.');
  return { ...collection, members: [...members] };
}
export function visibleMembers(collection, documents) {
  const ids = new Set(collection.members);
  return documents.filter(doc => ids.has(String(doc.id)));
}
