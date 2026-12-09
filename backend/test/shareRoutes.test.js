const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const audit = require("../utils/auditLogger");

audit.logAudit = async () => {};
audit.logActivity = async () => {};

const router = require("../routes/shareRoutes");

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
        json(data) {
            this.body = data;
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

test("share routes require authentication", () => {
    assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
});

test("GET shared-with-me returns shared documents", async () => {
    const rows = [{ id: 4, permission: "VIEW" }];
    await runWithQuery(async () => [rows], async () => {
        const res = response();
        await handler("/shared-with-me", "get")(
            { user: { id: 2 } }, res, (err) => { throw err; }
        );
        assert.ok(res.body);
        assert.deepEqual(res.body.data, rows);
    });
});

test("GET shared-with-me forwards database errors", async () => {
    const error = new Error("database failed");
    await runWithQuery(async () => { throw error; }, async () => {
        let forwarded;
        await handler("/shared-with-me", "get")(
            { user: { id: 2 } }, response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded, error);
    });
});

test("GET document shares denies non-owners", async () => {
    await runWithQuery(async () => [[{ user_id: 9 }]], async () => {
        let forwarded;
        await handler("/:id", "get")(
            { params: { id: "5" }, user: { id: 2, role: "USER" } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 403);
    });
});

test("GET document shares returns shares for owner", async () => {
    const shares = [{ id: 3, permission: "EDIT" }];
    await runWithQuery(async (sql) => {
        if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
        return [shares];
    }, async () => {
        const res = response();
        await handler("/:id", "get")(
            { params: { id: "5" }, user: { id: 2, role: "USER" } },
            res, (err) => { throw err; }
        );
        assert.deepEqual(res.body.data, shares);
    });
});

test("POST share rejects invalid permissions", async () => {
    await runWithQuery(async () => [[{ user_id: 2 }]], async () => {
        let forwarded;
        await handler("/:id", "post")(
            {
                params: { id: "5" },
                user: { id: 2, role: "USER" },
                body: { target_email: "user@example.com", permission: "INVALID" }
            },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 400);
    });
});

test("POST share rejects sharing with yourself", async () => {
    await runWithQuery(async (sql) => {
        if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
        return [[{ id: 2, name: "Owner", email: "owner@example.com" }]];
    }, async () => {
        let forwarded;
        await handler("/:id", "post")(
            {
                params: { id: "5" },
                user: { id: 2, role: "USER" },
                body: { target_user_id: 2 }
            },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 400);
    });
});

test("POST share creates a document share", async () => {
    const calls = [];
    await runWithQuery(async (sql) => {
        calls.push(sql);
        if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
        if (sql.includes("SELECT id, name, email FROM users")) {
            return [[{ id: 7, name: "Reader", email: "reader@example.com" }]];
        }
        return [{ affectedRows: 1 }];
    }, async () => {
        const res = response();
        await handler("/:id", "post")(
            {
                params: { id: "5" },
                user: { id: 2, email: "owner@example.com", role: "USER" },
                body: { target_user_id: 7, permission: "VIEW" },
                ip: "127.0.0.1"
            },
            res, (err) => { throw err; }
        );
        assert.ok(calls.some((sql) => sql.includes("INSERT INTO document_shares")));
        assert.equal(res.body.data.user_id, 7);
        assert.equal(res.body.data.permission, "VIEW");
    });
});

test("DELETE share returns 404 when share record does not exist", async () => {
    await runWithQuery(async (sql) => {
        if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
        return [[]];
    }, async () => {
        let forwarded;
        await handler("/:id/:shareId", "delete")(
            {
                params: { id: "5", shareId: "9" },
                user: { id: 2, role: "USER" }
            },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 404);
    });
});

test("DELETE share revokes access for document owner", async () => {
    const calls = [];
    await runWithQuery(async (sql) => {
        calls.push(sql);
        if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
        if (sql.includes("SELECT shared_with FROM document_shares")) return [[{ shared_with: 7 }]];
        return [{ affectedRows: 1 }];
    }, async () => {
        const res = response();
        await handler("/:id/:shareId", "delete")(
            {
                params: { id: "5", shareId: "9" },
                user: { id: 2, email: "owner@example.com", role: "USER" },
                ip: "127.0.0.1"
            },
            res, (err) => { throw err; }
        );
        assert.ok(calls.some((sql) => sql.includes("DELETE FROM document_shares")));
        assert.ok(res.body);
    });
});
