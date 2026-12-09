const test = require("node:test");
const assert = require("node:assert/strict");

const requestLogger = require("../middleware/requestLogger");

function setup(path = "/api/documents", method = "GET", statusCode = 200) {
    const req = { path, method };
    const headers = {};
    const events = {};
    const logs = [];

    const res = {
        statusCode,
        setHeader(name, value) {
            headers[name] = value;
        },
        on(event, callback) {
            events[event] = callback;
        },
    };

    let nextCalled = false;

    requestLogger(req, res, () => {
        nextCalled = true;
    });

    function finish() {
        const originalLog = console.log;
        console.log = (...args) => logs.push(args.join(" "));

        try {
            events.finish();
        } finally {
            console.log = originalLog;
        }
    }

    return { req, headers, events, logs, nextCalled, finish };
}

test("generates a request ID and sets the response header", () => {
    const { req, headers } = setup();

    assert.match(req.requestId, /^[0-9a-f-]{36}$/i);
    assert.equal(headers["X-Request-Id"], req.requestId);
});

test("calls next middleware", () => {
    const { nextCalled } = setup();

    assert.equal(nextCalled, true);
});

test("registers a finish event listener", () => {
    const { events } = setup();

    assert.equal(typeof events.finish, "function");
});

test("logs request details when response finishes", () => {
    const { req, logs, finish } = setup("/api/documents", "POST", 201);

    finish();

    assert.equal(logs.length, 1);
    assert.ok(logs[0].includes(req.requestId));
    assert.match(logs[0], /POST \/api\/documents 201/);
    assert.match(logs[0], /ms$/);
});

test("redacts JWT tokens from request paths", () => {
    const token = "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjF9.signature123";
    const { logs, finish } = setup(`/api/share/${token}`);

    finish();

    assert.match(logs[0], /\/api\/share\/\[REDACTED\]/);
    assert.equal(logs[0].includes(token), false);
});

test("uses root path when request path is missing", () => {
    const { logs, finish } = setup(null);

    finish();

    assert.match(logs[0], /GET \/ 200/);
});
