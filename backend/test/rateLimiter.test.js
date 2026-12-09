const test = require("node:test");
const assert = require("node:assert/strict");

const { createRateLimiter } = require("../middleware/rateLimiter");

function request(ip = "127.0.0.1") {
    return {
        ip,
        socket: { remoteAddress: ip }
    };
}

function response() {
    const headers = {};

    return {
        headers,
        setHeader(name, value) {
            headers[name] = value;
        }
    };
}

test("allows requests within the configured limit", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
    const req = request();
    const res = response();
    let nextCalls = 0;

    limiter(req, res, () => nextCalls++);
    limiter(req, res, () => nextCalls++);

    assert.equal(nextCalls, 2);
    assert.equal(res.headers["X-RateLimit-Limit"], 2);
    assert.equal(res.headers["X-RateLimit-Remaining"], 0);
});

test("rejects requests exceeding the configured limit", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1 });
    const req = request();
    let forwardedError;

    limiter(req, response(), () => {});
    limiter(req, response(), (error) => {
        forwardedError = error;
    });

    assert.ok(forwardedError);
    assert.equal(forwardedError.statusCode, 429);
});

test("sets Retry-After when the limit is exceeded", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1 });
    const req = request();
    const res = response();

    limiter(req, response(), () => {});
    limiter(req, res, () => {});

    assert.ok(res.headers["Retry-After"] >= 1);
});

test("tracks different client IP addresses independently", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1 });
    let nextCalls = 0;

    limiter(request("192.168.1.1"), response(), () => nextCalls++);
    limiter(request("192.168.1.2"), response(), () => nextCalls++);

    assert.equal(nextCalls, 2);
});

test("sets rate limit remaining headers", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 5 });
    const res = response();

    limiter(request(), res, () => {});

    assert.equal(res.headers["X-RateLimit-Limit"], 5);
    assert.equal(res.headers["X-RateLimit-Remaining"], 4);
    assert.ok(res.headers["X-RateLimit-Reset"] > 0);
});

test("uses a custom message for rate limit errors", () => {
    const message = "Custom rate limit message";
    const limiter = createRateLimiter({
        windowMs: 60000,
        max: 1,
        message
    });

    let forwardedError;

    limiter(request(), response(), () => {});
    limiter(request(), response(), (error) => {
        forwardedError = error;
    });

    assert.equal(forwardedError.message, message);
});
