const test = require("node:test");
const assert = require("node:assert/strict");

const router = require("../routes/healthRoutes");
const { pool } = require("../config/db");

const originalQuery = pool.query;

function handler(path) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods.get
    );
    assert.ok(layer, `GET ${path} route exists`);
    return layer.route.stack[0].handle;
}

function execute(fn) {
    const result = { statusCode: 200, body: null };
    const res = {
        status(code) { result.statusCode = code; return this; },
        json(body) { result.body = body; return this; }
    };
    return Promise.resolve(fn({}, res)).then(() => result);
}

test("health endpoint returns valid status and timestamp", async () => {
    const result = await execute(handler("/"));
    assert.equal(result.body.status, "UP");
    assert.equal(result.body.success, true);
    assert.ok(!Number.isNaN(Date.parse(result.body.timestamp)));
});

test("readiness endpoint returns READY when database succeeds", async () => {
    pool.query = async (options) => {
        assert.deepEqual(options, { sql: "SELECT 1", timeout: 3000 });
        return [[{ 1: 1 }]];
    };
    try {
        const result = await execute(handler("/ready"));
        assert.deepEqual(result.body, { success: true, status: "READY" });
    } finally {
        pool.query = originalQuery;
    }
});

test("readiness endpoint returns 503 when database fails", async () => {
    pool.query = async () => { throw new Error("Database unavailable"); };
    try {
        const result = await execute(handler("/ready"));
        assert.equal(result.statusCode, 503);
        assert.deepEqual(result.body, { success: false, status: "NOT_READY" });
    } finally {
        pool.query = originalQuery;
    }
});
