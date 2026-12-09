const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const documentAccess = require("../utils/documentAccess");
const auditLogger = require("../utils/auditLogger");

documentAccess.requireDocumentAccess = async () => {};
auditLogger.logActivity = async () => {};

const router = require("../routes/commentRoutes");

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
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; }
    };
}

const user = { id: 7, role: "USER" };

test("comment routes require authentication", () => {
    assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
});

test("GET comments groups replies under root comments", async () => {
    const original = pool.query;
    pool.query = async () => [[
        { id: 1, parent_id: null, comment: "Root" },
        { id: 2, parent_id: 1, comment: "Reply" }
    ]];

    try {
        const res = response();
        let forwarded;
        await handler("/:id", "get")(
            { params: { id: "10" }, user }, res, (err) => { forwarded = err; }
        );
        assert.equal(forwarded, undefined);
        assert.equal(res.body.data.length, 1);
        assert.equal(res.body.data[0].comment, "Root");
        assert.equal(res.body.data[0].replies[0].comment, "Reply");
    } finally {
        pool.query = original;
    }
});

test("GET comments forwards database errors", async () => {
    const original = pool.query;
    const error = new Error("Database error");
    pool.query = async () => { throw error; };

    try {
        let forwarded;
        await handler("/:id", "get")(
            { params: { id: "10" }, user }, response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded, error);
    } finally {
        pool.query = original;
    }
});

test("POST comments rejects invalid text", async () => {
    for (const comment of [undefined, null, 123, "", "   ", "a".repeat(5001)]) {
        let forwarded;
        await handler("/:id", "post")(
            { params: { id: "10" }, user, body: { comment } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    }
});

test("POST comments rejects an invalid parent comment", async () => {
    const original = pool.query;
    pool.query = async () => [[]];

    try {
        let forwarded;
        await handler("/:id", "post")(
            { params: { id: "10" }, user, body: { comment: "Reply", parent_id: 99 } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    } finally {
        pool.query = original;
    }
});

test("POST comments creates a normalized comment", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        if (calls === 1) return [{ insertId: 25 }];
        return [[{ id: 25, comment: "Hello", user_id: 7 }]];
    };

    try {
        const res = response();
        await handler("/:id", "post")(
            { params: { id: "10" }, user, body: { comment: "  Hello  " } },
            res, (err) => { throw err; }
        );
        assert.equal(res.statusCode, 201);
        assert.equal(res.body.message, "Comment posted.");
        assert.equal(res.body.data.comment, "Hello");
    } finally {
        pool.query = original;
    }
});

test("PUT comments rejects editing another user's comment", async () => {
    const original = pool.query;
    pool.query = async () => [[{ user_id: 99 }]];

    try {
        let forwarded;
        await handler("/:id/:commentId", "put")(
            { params: { id: "10", commentId: "25" }, user, body: { comment: "Updated" } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 403);
    } finally {
        pool.query = original;
    }
});

test("PUT comments updates the owner's comment", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        return calls === 1 ? [[{ user_id: 7 }]] : [[]];
    };

    try {
        const res = response();
        await handler("/:id/:commentId", "put")(
            { params: { id: "10", commentId: "25" }, user, body: { comment: " Updated " } },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.message, "Comment updated.");
        assert.equal(calls, 2);
    } finally {
        pool.query = original;
    }
});

test("DELETE comments rejects missing comments", async () => {
    const original = pool.query;
    pool.query = async () => [[]];

    try {
        let forwarded;
        await handler("/:id/:commentId", "delete")(
            { params: { id: "10", commentId: "25" }, user },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 404);
    } finally {
        pool.query = original;
    }
});

test("DELETE comments removes the owner's comment", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        return calls === 1 ? [[{ user_id: 7 }]] : [[]];
    };

    try {
        const res = response();
        await handler("/:id/:commentId", "delete")(
            { params: { id: "10", commentId: "25" }, user },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.message, "Comment deleted.");
        assert.equal(calls, 2);
    } finally {
        pool.query = original;
    }
});

test("GET activity returns document activity logs", async () => {
    const original = pool.query;
    pool.query = async () => [[{ id: 1, action: "ADDED_COMMENT" }]];

    try {
        const res = response();
        await handler("/:id/activity", "get")(
            { params: { id: "10" }, user }, res, (err) => { throw err; }
        );
        assert.equal(res.body.data[0].action, "ADDED_COMMENT");
    } finally {
        pool.query = original;
    }
});
