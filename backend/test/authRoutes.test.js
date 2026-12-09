const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const audit = require("../utils/auditLogger");

audit.logAudit = async () => {};

const router = require("../routes/authRoutes");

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

const user = {
    id: 2,
    name: "Test User",
    email: "test@example.com",
    role: "EMPLOYEE",
    status: "ACTIVE",
    password_hash: "$2a$10$abcdefghijklmnopqrstuu"
};

test("auth routes register expected endpoints", () => {
    assert.ok(router.stack.some((layer) => layer.route?.path === "/register"));
    assert.ok(router.stack.some((layer) => layer.route?.path === "/login"));
    assert.ok(router.stack.some((layer) => layer.route?.path === "/logout"));
    assert.ok(router.stack.some((layer) => layer.route?.path === "/me"));
});

test("register rejects missing name", async () => {
    let forwarded;
    await handler("/register", "post")(
        { body: { email: "test@example.com", password: "Password1" } },
        response(), (err) => { forwarded = err; }
    );
    assert.equal(forwarded.statusCode, 400);
});

test("register rejects invalid email", async () => {
    let forwarded;
    await handler("/register", "post")(
        { body: { name: "Test", email: "invalid", password: "Password1" } },
        response(), (err) => { forwarded = err; }
    );
    assert.equal(forwarded.statusCode, 400);
});

test("register rejects weak passwords", async () => {
    let forwarded;
    await handler("/register", "post")(
        { body: { name: "Test", email: "test@example.com", password: "password" } },
        response(), (err) => { forwarded = err; }
    );
    assert.equal(forwarded.statusCode, 400);
});

test("login rejects missing email", async () => {
    let forwarded;
    await handler("/login", "post")(
        { body: { password: "Password1" } },
        response(), (err) => { forwarded = err; }
    );
    assert.equal(forwarded.statusCode, 400);
});

test("login rejects missing password", async () => {
    let forwarded;
    await handler("/login", "post")(
        { body: { email: "test@example.com" } },
        response(), (err) => { forwarded = err; }
    );
    assert.equal(forwarded.statusCode, 400);
});

test("login rejects unknown email", async () => {
    await runWithQuery(async () => [[]], async () => {
        let forwarded;
        await handler("/login", "post")(
            { body: { email: "unknown@example.com", password: "Password1" } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 401);
    });
});

test("login rejects inactive users", async () => {
    await runWithQuery(async () => [[{ ...user, status: "INACTIVE" }]], async () => {
        let forwarded;
        await handler("/login", "post")(
            { body: { email: user.email, password: "Password1" } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 403);
    });
});

test("GET me returns 404 when user does not exist", async () => {
    await runWithQuery(async () => [[]], async () => {
        let forwarded;
        await handler("/me", "get")(
            { user: { id: 2 } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded.statusCode, 404);
    });
});

test("GET me returns current user details", async () => {
    const res = response();
    await runWithQuery(async () => [[user]], async () => {
        await handler("/me", "get")(
            { user: { id: 2 } },
            res, (err) => { throw err; }
        );
    });
    assert.equal(res.body.data.id, 2);
    assert.equal(res.body.data.email, user.email);
});

test("GET me forwards database errors", async () => {
    const error = new Error("database unavailable");
    await runWithQuery(async () => { throw error; }, async () => {
        let forwarded;
        await handler("/me", "get")(
            { user: { id: 2 } },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded, error);
    });
});
