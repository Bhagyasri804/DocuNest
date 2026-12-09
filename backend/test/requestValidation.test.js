const test = require("node:test");
const assert = require("node:assert/strict");

const validateRequest = require("../middleware/validateRequest");

function runMiddleware(rules, request = {}) {
    let receivedError;
    let nextCalled = false;

    const req = {
        body: {},
        params: {},
        query: {},
        ...request,
    };

    const next = (error) => {
        receivedError = error;
        nextCalled = true;
    };

    validateRequest(rules)(req, {}, next);

    return { receivedError, nextCalled, req };
}

test("allows a valid request", () => {
    const result = runMiddleware({
        body: {
            name: { required: true, type: "string" },
        },
    }, {
        body: { name: "Mahima" },
    });

    assert.equal(result.nextCalled, true);
    assert.equal(result.receivedError, undefined);
});

test("rejects missing required fields", () => {
    const result = runMiddleware({
        body: {
            name: { required: true, type: "string" },
        },
    });

    assert.equal(result.receivedError.statusCode, 400);
    assert.deepEqual(result.receivedError.errors, [
        { field: "body.name", message: "is required" },
    ]);
});

test("rejects blank required fields", () => {
    const result = runMiddleware({
        body: {
            name: { required: true },
        },
    }, {
        body: { name: "   " },
    });

    assert.equal(result.receivedError.statusCode, 400);
});

test("accepts valid email addresses", () => {
    const result = runMiddleware({
        body: {
            email: { required: true, type: "email" },
        },
    }, {
        body: { email: "mahima@example.com" },
    });

    assert.equal(result.receivedError, undefined);
});

test("rejects invalid email addresses", () => {
    const result = runMiddleware({
        body: {
            email: { required: true, type: "email" },
        },
    }, {
        body: { email: "invalid-email" },
    });

    assert.equal(result.receivedError.statusCode, 400);
    assert.equal(result.receivedError.errors[0].field, "body.email");
});

test("enforces minimum string length", () => {
    const result = runMiddleware({
        body: {
            password: { type: "string", minLength: 8 },
        },
    }, {
        body: { password: "short" },
    });

    assert.match(result.receivedError.errors[0].message, /at least 8/);
});

test("enforces maximum string length", () => {
    const result = runMiddleware({
        body: {
            name: { type: "string", maxLength: 5 },
        },
    }, {
        body: { name: "Mahima" },
    });

    assert.match(result.receivedError.errors[0].message, /no more than 5/);
});

test("accepts numeric query parameters", () => {
    const result = runMiddleware({
        query: {
            page: { type: "number" },
        },
    }, {
        query: { page: "2" },
    });

    assert.equal(result.receivedError, undefined);
});

test("rejects invalid numeric query parameters", () => {
    const result = runMiddleware({
        query: {
            page: { type: "number" },
        },
    }, {
        query: { page: "abc" },
    });

    assert.equal(result.receivedError.statusCode, 400);
});

test("accepts boolean route parameters", () => {
    const result = runMiddleware({
        params: {
            active: { type: "boolean" },
        },
    }, {
        params: { active: "true" },
    });

    assert.equal(result.receivedError, undefined);
});

test("rejects unsupported validation sources", () => {
    assert.throws(
        () => validateRequest({ headers: { token: { required: true } } }),
        /Unsupported validation source/,
    );
});

test("rejects invalid rule configuration", () => {
    assert.throws(
        () => validateRequest({ body: { name: { unknown: true } } }),
        /Unsupported validation rule/,
    );
});

test("does not mutate request values", () => {
    const request = {
        body: { name: " Mahima " },
    };

    runMiddleware({
        body: {
            name: { type: "string" },
        },
    }, request);

    assert.equal(request.body.name, " Mahima ");
});
