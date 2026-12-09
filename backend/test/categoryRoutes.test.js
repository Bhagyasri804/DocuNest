const test = require("node:test");
const assert = require("node:assert/strict");

const router = require("../routes/categoryRoutes");
const { pool } = require("../config/db");
const AppError = require("../utils/AppError");

const originalQuery = pool.query;

function handler(path, method) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods[method]
    );
    assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
    return layer.route.stack.at(-1).handle;
}

async function execute(fn, req = {}) {
    const result = { statusCode: 200, body: null, error: null };
    const res = {
        status(code) {
            result.statusCode = code;
            return this;
        },
        json(body) {
            result.body = body;
            return this;
        }
    };

    await fn(
        { body: {}, params: {}, ...req },
        res,
        (error) => { result.error = error || null; }
    );
    return result;
}

async function withQuery(mock, callback) {
    pool.query = mock;
    try {
        await callback();
    } finally {
        pool.query = originalQuery;
    }
}

test("retrieves categories and document counts", async () => {
    await withQuery(async (sql) => {
        assert.match(sql, /LEFT JOIN documents/);
        return [[{ id: 1, name: "Reports", document_count: 3 }]];
    }, async () => {
        const result = await execute(handler("/", "get"));
        assert.equal(result.body.data[0].name, "Reports");
    });
});

test("forwards category retrieval database errors", async () => {
    const expected = new Error("Database unavailable");
    await withQuery(async () => { throw expected; }, async () => {
        const result = await execute(handler("/", "get"));
        assert.equal(result.error, expected);
    });
});

test("rejects invalid category names", async () => {
    for (const name of ["", "   ", 123, "x".repeat(101)]) {
        const result = await execute(handler("/", "post"), {
            body: { name }
        });
        assert.ok(result.error instanceof AppError);
        assert.equal(result.error.statusCode, 400);
    }
});

test("rejects invalid category colors", async () => {
    const result = await execute(handler("/", "post"), {
        body: { name: "Reports", color: "blue" }
    });
    assert.equal(result.error.statusCode, 400);
});

test("rejects duplicate category names", async () => {
    await withQuery(async () => [[{ id: 1 }]], async () => {
        const result = await execute(handler("/", "post"), {
            body: { name: " Reports " }
        });
        assert.equal(result.error.statusCode, 409);
    });
});

test("creates categories with normalized names and default colors", async () => {
    let calls = 0;
    await withQuery(async (sql, params) => {
        calls++;
        if (calls === 1) return [[]];
        assert.match(sql, /INSERT INTO categories/);
        assert.deepEqual(params, ["Reports", "Monthly reports", "#2563eb"]);
        return [{ insertId: 12 }];
    }, async () => {
        const result = await execute(handler("/", "post"), {
            body: { name: " Reports ", description: "Monthly reports" }
        });
        assert.equal(result.statusCode, 201);
        assert.equal(result.body.data.id, 12);
        assert.equal(result.body.data.name, "Reports");
    });
});

test("rejects updates for missing categories", async () => {
    await withQuery(async () => [[]], async () => {
        const result = await execute(handler("/:id", "put"), {
            params: { id: "99" },
            body: { name: "Updated" }
        });
        assert.equal(result.error.statusCode, 404);
    });
});

test("updates category names and related document categories", async () => {
    const calls = [];
    await withQuery(async (sql, params) => {
        calls.push({ sql, params });
        if (calls.length === 1) return [[{ name: "Old" }]];
        return [{ affectedRows: 1 }];
    }, async () => {
        const result = await execute(handler("/:id", "put"), {
            params: { id: "5" },
            body: { name: "New" }
        });
        assert.equal(result.error, null);
        assert.equal(calls.length, 3);
        assert.deepEqual(calls[2].params, ["New", "Old"]);
    });
});

test("rejects deletion when category is missing or in use", async () => {
    await withQuery(async () => [{ affectedRows: 0 }], async () => {
        const result = await execute(handler("/:id", "delete"), {
            params: { id: "5" }
        });
        assert.equal(result.error.statusCode, 409);
    });
});

test("deletes unused categories successfully", async () => {
    await withQuery(async () => [{ affectedRows: 1 }], async () => {
        const result = await execute(handler("/:id", "delete"), {
            params: { id: "5" }
        });
        assert.equal(result.error, null);
        assert.ok(result.body);
    });
});
