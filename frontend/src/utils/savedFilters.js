const MAX_FILTERS = 20;
export function normalizeFilter(input) {
  return {
    name: String(input.name || '').trim().slice(0, 60),
    search: String(input.search || '').slice(0, 250),
    category: String(input.category || 'All').slice(0, 100),
    favorite: Boolean(input.favorite),
    sort: ['newest','oldest','name-asc','name-desc','size-asc','size-desc','updated'].includes(input.sort) ? input.sort : 'newest',
  };
}
export function readFilters(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(`docunest_filters_${userId}`) || '[]');
    return Array.isArray(parsed) ? parsed.filter(x => x && x.id && x.name).slice(0, MAX_FILTERS).map(x => ({ ...normalizeFilter(x), id: String(x.id) })) : [];
  } catch { return []; }
}
export function saveFilters(userId, filters) {
  localStorage.setItem(`docunest_filters_${userId}`, JSON.stringify(filters.slice(0, MAX_FILTERS)));
}
export function appendFilter(filters, input) {
  const item = normalizeFilter(input);
  if (!item.name) throw new Error('Enter a name for this filter.');
  if (filters.some(x => x.name.toLowerCase() === item.name.toLowerCase())) throw new Error('A filter with that name already exists.');
  if (filters.length >= MAX_FILTERS) throw new Error('Remove an old filter before adding another.');
  return [...filters, { ...item, id: crypto.randomUUID() }];
}
