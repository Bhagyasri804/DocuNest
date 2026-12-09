const test = require("node:test");
const assert = require("node:assert/strict");

const router = require("../routes/tagRoutes");
const { pool } = require("../config/db");

function handler(path, method) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods[method]
    );
    assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
    return layer.route.stack.at(-1).handle;
}

function response() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.body = data;
            return this;
        }
    };
}

test("tag routes require authentication middleware", () => {
    assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
});

test("GET / returns tags", async () => {
    const original = pool.query;
    const rows = [{ id: 1, name: "work", document_count: 2 }];
    pool.query = async () => [rows];

    try {
        const res = response();
        let forwarded;
        await handler("/", "get")({}, res, (err) => { forwarded = err; });
        assert.equal(forwarded, undefined);
        assert.equal(res.body.data[0].name, "work");
    } finally {
        pool.query = original;
    }
});

test("GET / forwards database errors", async () => {
    const original = pool.query;
    const error = new Error("Database unavailable");
    pool.query = async () => { throw error; };

    try {
        let forwarded;
        await handler("/", "get")({}, response(), (err) => { forwarded = err; });
        assert.equal(forwarded, error);
    } finally {
        pool.query = original;
    }
});

test("POST / rejects invalid tag names", async () => {
    for (const name of [undefined, null, 123, "", "   ", "a".repeat(101)]) {
        const res = response();
        let forwarded;
        await handler("/", "post")(
            { body: { name } },
            res,
            (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    }
});

test("POST / returns existing tag without inserting", async () => {
    const original = pool.query;
    const existing = [{ id: 4, name: "work" }];
    let calls = 0;
    pool.query = async () => {
        calls++;
        return [existing];
    };

    try {
        const res = response();
        await handler("/", "post")({ body: { name: "WORK" } }, res, (err) => { throw err; });
        assert.equal(res.body.message, "Tag already exists.");
        assert.equal(calls, 1);
    } finally {
        pool.query = original;
    }
});

test("POST / creates a normalized tag", async () => {
    const original = pool.query;
    const calls = [];
    pool.query = async (...args) => {
        calls.push(args);
        return calls.length === 1 ? [[]] : [{ insertId: 9 }];
    };

    try {
        const res = response();
        await handler("/", "post")({ body: { name: "  Work Notes  " } }, res, (err) => { throw err; });
        assert.equal(res.statusCode, 201);
        assert.equal(res.body.data.name, "work notes");
        assert.equal(res.body.data.id, 9);
        assert.deepEqual(calls[0][1], ["work notes"]);
        assert.deepEqual(calls[1][1], ["work notes"]);
    } finally {
        pool.query = original;
    }
});

test("POST / forwards database errors", async () => {
    const original = pool.query;
    const error = new Error("Database unavailable");
    pool.query = async () => { throw error; };

    try {
        let forwarded;
        await handler("/", "post")(
            { body: { name: "work" } },
            response(),
            (err) => { forwarded = err; }
        );
        assert.equal(forwarded, error);
    } finally {
        pool.query = original;
    }
});
