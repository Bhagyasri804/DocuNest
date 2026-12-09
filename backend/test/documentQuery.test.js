const test = require("node:test");
const assert = require("node:assert/strict");

const AppError = require("../utils/AppError");
const { documentQuery } = require("../utils/documentQuery");

test("uses default pagination and updated sorting", () => {
assert.deepEqual(documentQuery({}), {
page: 1,
limit: 12,
offset: 0,
order: "d.updated_at DESC, d.id DESC"
});
});

test("calculates pagination offset", () => {
const result = documentQuery({ page: "3", limit: "20" });

assert.equal(result.page, 3);
assert.equal(result.limit, 20);
assert.equal(result.offset, 40);
});

test("supports all configured sorting options", () => {
const expected = {
newest: "d.created_at DESC, d.id DESC",
oldest: "d.created_at ASC, d.id ASC",
"name-asc": "d.title ASC, d.id ASC",
"name-desc": "d.title DESC, d.id DESC",
"size-asc": "d.file_size ASC, d.id ASC",
"size-desc": "d.file_size DESC, d.id DESC",
updated: "d.updated_at DESC, d.id DESC"
};

for (const [sort, order] of Object.entries(expected)) {
assert.equal(documentQuery({ sort }).order, order);
}
});

test("falls back to updated sorting for unknown sort values", () => {
assert.equal(
documentQuery({ sort: "invalid-sort" }).order,
"d.updated_at DESC, d.id DESC"
);
});

test("uses defaults for empty pagination values", () => {
assert.deepEqual(documentQuery({ page: "", limit: "" }), {
page: 1,
limit: 12,
offset: 0,
order: "d.updated_at DESC, d.id DESC"
});
});

test("rejects invalid page values", () => {
for (const page of ["abc", "1.5", "0", "-1", "100001"]) {
assert.throws(
() => documentQuery({ page }),
(error) => error instanceof AppError && error.statusCode === 400
);
}
});

test("rejects invalid limit values", () => {
for (const limit of ["abc", "1.5", "0", "-1", "101"]) {
assert.throws(
() => documentQuery({ limit }),
(error) => error instanceof AppError && error.statusCode === 400
);
}
});

test("accepts maximum allowed pagination values", () => {
const result = documentQuery({ page: "100000", limit: "100" });

assert.equal(result.page, 100000);
assert.equal(result.limit, 100);
assert.equal(result.offset, 9999900);
});

test("accepts valid string filters", () => {
assert.deepEqual(documentQuery({
search: "report",
category: "work",
tag: "important",
favorite: "true"
}), {
page: 1,
limit: 12,
offset: 0,
order: "d.updated_at DESC, d.id DESC"
});
});

test("rejects non-string filter values", () => {
for (const key of ["search", "category", "tag", "favorite"]) {
assert.throws(
() => documentQuery({ [key]: 123 }),
(error) => error instanceof AppError && error.statusCode === 400
);
}
});

test("rejects filter values longer than 250 characters", () => {
for (const key of ["search", "category", "tag", "favorite"]) {
assert.throws(
() => documentQuery({ [key]: "a".repeat(251) }),
(error) => error instanceof AppError && error.statusCode === 400
);
}
});

test("accepts filter values up to 250 characters", () => {
assert.doesNotThrow(() => documentQuery({
search: "a".repeat(250),
category: "b".repeat(250),
tag: "c".repeat(250),
favorite: "d".repeat(250)
}));
});

