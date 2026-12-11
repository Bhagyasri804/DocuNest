const test = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../utils/AppError');
const {
    successResponse,
    paginationResponse
} = require('../utils/apiResponse');
const { documentQuery } = require('../utils/documentQuery');

test('AppError preserves valid HTTP error status', () => {
    const error = new AppError('Forbidden', 403);
    assert.equal(error.statusCode, 403);
    assert.equal(error.message, 'Forbidden');
});

test('AppError replaces invalid status with 500', () => {
    assert.equal(new AppError('Error', 200).statusCode, 500);
});

test('success response supplies default values', () => {
    assert.deepEqual(successResponse(), {
        success: true,
        message: 'Request successful',
        data: null
    });
});

test('success response preserves metadata', () => {
    const result = successResponse('Saved', { id: 1 }, { version: 2 });
    assert.equal(result.data.id, 1);
    assert.equal(result.meta.version, 2);
});

test('pagination correctly calculates next and previous pages', () => {
    const result = paginationResponse([], 2, 10, 25);
    assert.equal(result.totalPages, 3);
    assert.equal(result.hasNextPage, true);
    assert.equal(result.hasPreviousPage, true);
});

test('pagination handles invalid numeric values', () => {
    const result = paginationResponse(null, -1, 0, -10);
    assert.equal(result.currentPage, 1);
    assert.equal(result.pageSize, 10);
    assert.equal(result.totalItems, 0);
    assert.deepEqual(result.data, []);
});

test('document query uses safe pagination defaults', () => {
    const result = documentQuery({});
    assert.equal(result.page, 1);
    assert.equal(result.limit, 12);
    assert.equal(result.offset, 0);
});

test('document query calculates correct page offset', () => {
    const result = documentQuery({ page: '3', limit: '10' });
    assert.equal(result.offset, 20);
});

test('document query rejects excessive page size', () => {
    assert.throws(
        () => documentQuery({ limit: 101 }),
        { statusCode: 400 }
    );
});

test('document query rejects invalid filters', () => {
    assert.throws(
        () => documentQuery({ search: ['invalid'] }),
        { statusCode: 400 }
    );
});

test('document query uses allowlisted sorting', () => {
    const result = documentQuery({ sort: 'name-asc' });
    assert.equal(result.order, 'd.title ASC, d.id ASC');
});

test('unsupported sorting falls back to the default', () => {
    const result = documentQuery({ sort: 'unknown' });
    assert.equal(result.order, 'd.updated_at DESC, d.id DESC');
});
