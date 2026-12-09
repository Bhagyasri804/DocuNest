const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret-for-auth-middleware-123456";

const { pool } = require("../config/db");
const { authenticateToken, authorizeRoles } = require("../middleware/authMiddleware");

const secret = process.env.JWT_SECRET;

function createToken(payload = { id: 1 }, options = {}) {
    return jwt.sign(payload, secret, options);
}

async function authenticate(token, headerName = "authorization") {
    const req = {
        headers: token === undefined ? {} : { [headerName]: `Bearer ${token}` }
    };

    let forwardedError;
    let nextCalled = false;

    await authenticateToken(req, {}, (error) => {
        nextCalled = true;
        forwardedError = error;
    });

    return { req, forwardedError, nextCalled };
}

test("rejects requests without an authorization header", async () => {
    const { forwardedError } = await authenticate(undefined);

    assert.equal(forwardedError.statusCode, 401);
    assert.match(forwardedError.message, /Authentication required/);
});

test("rejects authorization headers without Bearer scheme", async () => {
    const req = { headers: { authorization: "Basic abc123" } };
    let error;

    await authenticateToken(req, {}, (err) => { error = err; });

    assert.equal(error.statusCode, 401);
});

test("rejects invalid JWT tokens", async () => {
    const { forwardedError } = await authenticate("invalid.token.value");

    assert.equal(forwardedError.statusCode, 401);
    assert.match(forwardedError.message, /Invalid authentication token/);
});

test("rejects expired JWT tokens", async () => {
    const token = createToken({ id: 1 }, { expiresIn: "-1s" });
    const { forwardedError } = await authenticate(token);

    assert.equal(forwardedError.statusCode, 401);
    assert.match(forwardedError.message, /Session has expired/);
});

test("accepts valid tokens and attaches user details", async () => {
    pool.query = async () => [[{
        id: 1,
        name: "Test User",
        email: "test@example.com",
        role: "ADMIN",
        status: "ACTIVE"
    }]];

    const { req, forwardedError, nextCalled } = await authenticate(createToken());

    assert.equal(forwardedError, undefined);
    assert.equal(nextCalled, true);
    assert.deepEqual(req.user, {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        role: "ADMIN"
    });
});

test("rejects tokens for users that no longer exist", async () => {
    pool.query = async () => [[]];

    const { forwardedError } = await authenticate(createToken());

    assert.equal(forwardedError.statusCode, 401);
    assert.match(forwardedError.message, /no longer exists/);
});

test("rejects inactive users", async () => {
    pool.query = async () => [[{
        id: 1, name: "Test", email: "test@example.com",
        role: "USER", status: "INACTIVE"
    }]];

    const { forwardedError } = await authenticate(createToken());

    assert.equal(forwardedError.statusCode, 403);
});

test("rejects suspended users", async () => {
    pool.query = async () => [[{
        id: 1, name: "Test", email: "test@example.com",
        role: "USER", status: "SUSPENDED"
    }]];

    const { forwardedError } = await authenticate(createToken());

    assert.equal(forwardedError.statusCode, 403);
});

test("forwards database errors to next middleware", async () => {
    pool.query = async () => {
        throw new Error("Database unavailable");
    };

    const { forwardedError } = await authenticate(createToken());

    assert.equal(forwardedError.message, "Database unavailable");
});

test("allows authorized roles and rejects unauthorized roles", () => {
    let allowed = false;
    authorizeRoles("ADMIN")(
        { user: { role: "ADMIN" } }, {}, () => { allowed = true; }
    );
    assert.equal(allowed, true);

    let forbiddenError;
    authorizeRoles("ADMIN")(
        { user: { role: "USER" } }, {}, (error) => { forbiddenError = error; }
    );
    assert.equal(forbiddenError.statusCode, 403);
});
