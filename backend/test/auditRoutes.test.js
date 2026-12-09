const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const router = require("../routes/auditRoutes");

function handler(path, method) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods[method]
    );
    assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
    return layer.route.stack.at(-1).handle;
}

function response() {
    return {
        body: undefined,
        statusCode: 200,
        json(data) {
            this.body = data;
            return this;
        },
        status(code) {
            this.statusCode = code;
            return this;
        }
    };
}

async function runWithQuery(mock, callback) {
    const original = pool.query;
    pool.query = mock;
    try {
        await callback();
    } finally {
        pool.query = original;
    }
}

test("audit routes require authentication and admin authorization", () => {
    assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
    assert.equal(router.stack[1].name, "<anonymous>");
});

test("GET audit logs returns paginated records", async () => {
    const logs = [{ id: 1, action: "DOCUMENT_CREATED" }];
    let calls = 0;

    await runWithQuery(async () => {
        calls++;
        return calls === 1 ? [[{ total: 1 }]] : [logs];
    }, async () => {
        const res = response();
        await handler("/", "get")(
            { query: {}, user: { id: 1, role: "ADMIN" } },
            res,
            (err) => { throw err; }
        );
        assert.equal(calls, 2);
        assert.equal(res.body.data.length, 1);
        assert.equal(res.body.data[0].action, "DOCUMENT_CREATED");
    });
});

test("GET audit logs applies filters and pagination parameters", async () => {
    const calls = [];

    await runWithQuery(async (sql, params) => {
        calls.push({ sql, params });
        return sql.includes("COUNT(*)")
            ? [[{ total: 2 }]]
            : [[{ id: 2, action: "DOCUMENT_UPDATED" }]];
    }, async () => {
        const res = response();
        await handler("/", "get")({
            query: {
                page: "2",
                limit: "5",
                action: "DOCUMENT_UPDATED",
                status: "SUCCESS",
                search: " mahima ",
                from: "2026-12-01",
                to: "2026-12-09"
            },
            user: { id: 1, role: "ADMIN" }
        }, res, (err) => { throw err; });

        assert.match(calls[0].sql, /action = \?/);
        assert.match(calls[0].sql, /status = \?/);
        assert.match(calls[0].sql, /user_email LIKE/);
        assert.match(calls[0].sql, /created_at >=/);
        assert.match(calls[0].sql, /created_at <=/);
        assert.deepEqual(calls[0].params, [
            "DOCUMENT_UPDATED", "SUCCESS",
            "%mahima%", "%mahima%", "%mahima%",
            "2026-12-01 00:00:00", "2026-12-09 23:59:59"
        ]);
        assert.deepEqual(calls[1].params.slice(-2), [5, 5]);
        assert.equal(res.body.data.length, 1);
    });
});

test("GET audit logs ignores All filters and normalizes pagination", async () => {
    let dataParams;

    await runWithQuery(async (sql, params) => {
        if (sql.includes("COUNT(*)")) return [[{ total: 0 }]];
        dataParams = params;
        return [[]];
    }, async () => {
        const res = response();
        await handler("/", "get")({
            query: { page: "-2", limit: "500", action: "All", status: "All" },
            user: { id: 1, role: "ADMIN" }
        }, res, (err) => { throw err; });

        assert.deepEqual(dataParams, [100, 0]);
        assert.equal(res.body.data.length, 0);
    });
});

test("GET audit logs rejects non-string search queries", async () => {
    const res = response();
    await handler("/", "get")({
        query: { search: ["invalid"] },
        user: { id: 1, role: "ADMIN" }
    }, res, (err) => { throw err; });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Invalid search query.");
});

test("GET audit logs forwards count query database errors", async () => {
    const error = new Error("count query failed");

    await runWithQuery(async () => { throw error; }, async () => {
        let forwarded;
        await handler("/", "get")({
            query: {},
            user: { id: 1, role: "ADMIN" }
        }, response(), (err) => { forwarded = err; });

        assert.equal(forwarded, error);
    });
});

test("GET audit logs forwards records query database errors", async () => {
    const error = new Error("records query failed");
    let calls = 0;

    await runWithQuery(async () => {
        calls++;
        if (calls === 1) return [[{ total: 1 }]];
        throw error;
    }, async () => {
        let forwarded;
        await handler("/", "get")({
            query: {},
            user: { id: 1, role: "ADMIN" }
        }, response(), (err) => { forwarded = err; });

        assert.equal(forwarded, error);
    });
});

