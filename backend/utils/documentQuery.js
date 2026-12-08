const AppError = require('./AppError');
const orders = Object.freeze({
    newest: 'd.created_at DESC, d.id DESC',
    oldest: 'd.created_at ASC, d.id ASC',
    'name-asc': 'd.title ASC, d.id ASC',
    'name-desc': 'd.title DESC, d.id DESC',
    'size-asc': 'd.file_size ASC, d.id ASC',
    'size-desc': 'd.file_size DESC, d.id DESC',
    updated: 'd.updated_at DESC, d.id DESC'
});
function integer(value, fallback, max) {
    if (value === undefined || value === '') return fallback;
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < 1 || n > max) throw new AppError('Invalid pagination value.', 400);
    return n;
}
function documentQuery(query) {
    const page = integer(query.page, 1, 100000);
    const limit = integer(query.limit, 12, 100);
    const order = Object.hasOwn(orders, query.sort) ? orders[query.sort] : orders.updated;
    for (const key of ['search', 'category', 'tag', 'favorite']) {
        if (query[key] !== undefined && (typeof query[key] !== 'string' || query[key].length > 250)) {
            throw new AppError(`Invalid ${key} filter.`, 400);
        }
    }
    return { page, limit, offset: (page - 1) * limit, order };
}
module.exports = { documentQuery };
