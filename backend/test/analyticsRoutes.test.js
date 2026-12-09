const test = require("node:test");
const assert = require("node:assert/strict");

const router = require("../routes/analyticsRoutes");
const { pool } = require("../config/db");

const originalQuery = pool.query;

function handler(path, method) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods[method]
    );
    assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
    return layer.route.stack.at(-1).handle;
}

async function execute(fn, user) {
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
        { user },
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

function dashboardData() {
    return [
        [{ total_documents: 8, total_size_bytes: "4096" }],
        [{ total_users: 5 }],
        [{ category: "Reports", count: 4 }],
        [{ month: "Dec 2026", count: 3 }],
        [{ id: 1, user_name: "Mahima", user_email: "test@example.com" }]
    ];
}

test("retrieves complete analytics dashboard for admin users", async () => {
    const queries = [];
    const responses = dashboardData();

    await withQuery(async (sql) => {
        queries.push(sql);
        return [responses[queries.length - 1]];
    }, async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 1, role: "ADMIN" }
        );

        assert.equal(result.error, null);
        assert.equal(queries.length, 5);
        assert.match(queries[0], /WHERE 1=1/);
        assert.match(queries[1], /FROM users/);
        assert.match(queries[2], /GROUP BY category/);
        assert.match(queries[3], /INTERVAL 6 MONTH/);
        assert.match(queries[4], /LIMIT 10/);
        assert.doesNotMatch(queries[4], /WHERE a\.user_id/);

        assert.equal(result.body.success, true);
        assert.equal(result.body.data.totalDocuments, 8);
        assert.equal(result.body.data.totalSizeBytes, 4096);
        assert.equal(result.body.data.totalUsers, 5);
        assert.equal(result.body.data.categoryDistribution[0].category, "Reports");
        assert.equal(result.body.data.monthlyUploads[0].count, 3);
        assert.equal(result.body.data.recentActivity.length, 1);
    });
});

test("filters dashboard documents and recent activity for regular users", async () => {
    const queries = [];
    const responses = dashboardData();

    await withQuery(async (sql) => {
        queries.push(sql);
        return [responses[queries.length - 1]];
    }, async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 7, role: "USER" }
        );

        assert.equal(result.error, null);
        assert.equal(queries.length, 5);
        assert.match(queries[0], /WHERE user_id = 7/);
        assert.match(queries[2], /WHERE user_id = 7/);
        assert.match(queries[3], /WHERE user_id = 7/);
        assert.match(queries[4], /WHERE a\.user_id = 7/);
        assert.equal(result.body.data.totalDocuments, 8);
    });
});

test("normalizes missing dashboard statistics to zero", async () => {
    const responses = [
        [{ total_documents: null, total_size_bytes: null }],
        [{ total_users: null }],
        [],
        [],
        []
    ];
    let calls = 0;

    await withQuery(async () => [responses[calls++]], async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 2, role: "ADMIN" }
        );

        assert.equal(result.error, null);
        assert.equal(result.body.data.totalDocuments, 0);
        assert.equal(result.body.data.totalSizeBytes, 0);
        assert.equal(result.body.data.totalUsers, 0);
        assert.deepEqual(result.body.data.categoryDistribution, []);
        assert.deepEqual(result.body.data.monthlyUploads, []);
        assert.deepEqual(result.body.data.recentActivity, []);
    });
});

test("converts numeric storage values to numbers", async () => {
    const responses = dashboardData();
    responses[0][0].total_size_bytes = "8192";

    await withQuery(async (sql, params) => {
        if (sql.includes("total_documents")) return [responses[0]];
        return [[{ total_users: 5 }]];
    }, async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 1, role: "ADMIN" }
        );

        assert.equal(result.body.data.totalSizeBytes, 8192);
        assert.equal(typeof result.body.data.totalSizeBytes, "number");
    });
});

test("forwards dashboard database errors to error middleware", async () => {
    const expected = new Error("Analytics database unavailable");

    await withQuery(async () => {
        throw expected;
    }, async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 1, role: "ADMIN" }
        );

        assert.equal(result.error, expected);
    });
});

test("forwards errors from later dashboard queries", async () => {
    const expected = new Error("Activity query failed");
    let calls = 0;

    await withQuery(async () => {
        calls++;
        if (calls === 5) throw expected;
        return [[]];
    }, async () => {
        const result = await execute(
            handler("/dashboard", "get"),
            { id: 3, role: "USER" }
        );

        assert.equal(calls, 5);
        assert.equal(result.error, expected);
    });
});
