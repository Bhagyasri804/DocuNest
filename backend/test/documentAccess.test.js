const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const AppError = require("../utils/AppError");
const { documentAccess, requireDocumentAccess } = require("../utils/documentAccess");

async function withQueryMock(mock, callback) {
const originalQuery = pool.query;
pool.query = mock;
try {
await callback();
} finally {
pool.query = originalQuery;
}
}

test("rejects invalid document IDs", async () => {
for (const id of [0, -1, 1.5, NaN, Number.MAX_SAFE_INTEGER + 1, "1"]) {
await assert.rejects(
documentAccess(id, { id: 1, role: "USER" }),
(error) => error instanceof AppError && error.statusCode === 400
);
}
});

test("returns null when document does not exist", async () => {
await withQueryMock(async () => [[]], async () => {
assert.equal(await documentAccess(10, { id: 2, role: "USER" }), null);
});
});

test("returns ADMIN permission for administrators", async () => {
await withQueryMock(async () => [[{ user_id: 1, permission: "VIEW" }]], async () => {
assert.equal(await documentAccess(10, { id: 2, role: "ADMIN" }), "ADMIN");
});
});

test("returns OWNER permission for document owners", async () => {
await withQueryMock(async () => [[{ user_id: "5", permission: null }]], async () => {
assert.equal(await documentAccess(10, { id: 5, role: "USER" }), "OWNER");
});
});

test("returns shared document permission", async () => {
await withQueryMock(async () => [[{ user_id: 5, permission: "EDIT" }]], async () => {
assert.equal(await documentAccess(10, { id: 8, role: "USER" }), "EDIT");
});
});

test("returns null when user has no document permission", async () => {
await withQueryMock(async () => [[{ user_id: 5, permission: null }]], async () => {
assert.equal(await documentAccess(10, { id: 8, role: "USER" }), null);
});
});

test("queries document ownership and sharing for the requested user", async () => {
await withQueryMock(async (sql, params) => {
assert.match(sql, /LEFT JOIN document_shares/);
assert.deepEqual(params, [8, 10]);
return [[{ user_id: 5, permission: "VIEW" }]];
}, async () => {
assert.equal(await documentAccess(10, { id: 8, role: "USER" }), "VIEW");
});
});

test("propagates database errors", async () => {
const expected = new Error("Database unavailable");

await withQueryMock(async () => {
throw expected;
}, async () => {
await assert.rejects(documentAccess(10, { id: 2, role: "USER" }), expected);
});
});

test("allows access when permission is included in allowed list", async () => {
await withQueryMock(async () => [[{ user_id: 5, permission: "EDIT" }]], async () => {
assert.equal(
await requireDocumentAccess(10, { id: 8, role: "USER" }, ["VIEW", "EDIT"]),
"EDIT"
);
});
});

test("rejects access when permission is not allowed", async () => {
await withQueryMock(async () => [[{ user_id: 5, permission: "VIEW" }]], async () => {
await assert.rejects(
requireDocumentAccess(10, { id: 8, role: "USER" }, ["EDIT"]),
(error) => error instanceof AppError && error.statusCode === 403
);
});
});

test("rejects access when document is not available to user", async () => {
await withQueryMock(async () => [[]], async () => {
await assert.rejects(
requireDocumentAccess(10, { id: 8, role: "USER" }),
(error) => error instanceof AppError && error.statusCode === 403
);
});
});

test("allows any existing permission when allowed list is omitted", async () => {
await withQueryMock(async () => [[{ user_id: 5, permission: "VIEW" }]], async () => {
assert.equal(await requireDocumentAccess(10, { id: 8, role: "USER" }), "VIEW");
});
});
