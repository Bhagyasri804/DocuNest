const test = require("node:test");
const assert = require("node:assert/strict");

const notFoundMiddleware = require("../middleware/notFoundMiddleware");

test("forwards a 404 error for unknown routes", () => {
    let forwardedError;
    const req = { path: "/unknown" };
    const res = {};

    notFoundMiddleware(req, res, (error) => {
        forwardedError = error;
    });

    assert.ok(forwardedError);
    assert.equal(forwardedError.message, "Route not found");
    assert.equal(forwardedError.statusCode, 404);
});

test("includes the requested path in the error", () => {
    let forwardedError;

    notFoundMiddleware(
        { path: "/api/missing" },
        {},
        (error) => { forwardedError = error; }
    );

    assert.equal(forwardedError.path, "/api/missing");
});

test("forwards the error through next", () => {
    let nextCalled = false;

    notFoundMiddleware(
        { path: "/missing" },
        {},
        () => { nextCalled = true; }
    );

    assert.equal(nextCalled, true);
});
