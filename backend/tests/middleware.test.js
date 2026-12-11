const test = require('node:test');
const assert = require('node:assert/strict');
const validateRequest = require('../middleware/validateRequest');
const asyncHandler = require('../utils/asyncHandler');
const { createRateLimiter } = require('../middleware/rateLimiter');

test('validation accepts a valid email', () => {
    const middleware = validateRequest({
        body: { email: { required: true, type: 'email' } }
    });

    let called = false;

    middleware(
        { body: { email: 'user@example.com' } },
        {},
        error => {
            called = true;
            assert.equal(error, undefined);
        }
    );

    assert.equal(called, true);
});

test('validation rejects an invalid email', () => {
    const middleware = validateRequest({
        body: { email: { required: true, type: 'email' } }
    });

    let result;

    middleware(
        { body: { email: 'invalid' } },
        {},
        error => { result = error; }
    );

    assert.equal(result.statusCode, 400);
    assert.equal(result.errors[0].field, 'body.email');
});

test('validation rejects missing required values', () => {
    const middleware = validateRequest({
        body: { title: { required: true, type: 'string' } }
    });

    let result;

    middleware({ body: {} }, {}, error => { result = error; });

    assert.equal(result.statusCode, 400);
    assert.equal(result.errors[0].message, 'is required');
});

test('validation rejects invalid rule configuration', () => {
    assert.throws(() => validateRequest({
        unknown: { title: { required: true } }
    }), TypeError);
});

test('async handler forwards rejected promises', async () => {
    const failure = new Error('Request failed');
    let received;

    const handler = asyncHandler(async () => {
        throw failure;
    });

    await handler({}, {}, error => { received = error; });
    assert.equal(received, failure);
});

test('rate limiter blocks requests beyond the limit', () => {
    const limiter = createRateLimiter({
        windowMs: 60000,
        max: 2
    });

    const req = { ip: 'test-client' };
    const headers = {};
    const res = {
        setHeader(name, value) {
            headers[name] = value;
        }
    };

    const errors = [];

    for (let i = 0; i < 3; i++) {
        limiter(req, res, error => errors.push(error));
    }

    assert.equal(errors[0], undefined);
    assert.equal(errors[1], undefined);
    assert.equal(errors[2].statusCode, 429);
    assert.equal(headers['X-RateLimit-Remaining'], 0);
});

test('rate limiter separates independent clients', () => {
    const limiter = createRateLimiter({
        windowMs: 60000,
        max: 1
    });

    const res = { setHeader() {} };
    const errors = [];

    limiter({ ip: 'client-a' }, res, e => errors.push(e));
    limiter({ ip: 'client-b' }, res, e => errors.push(e));

    assert.deepEqual(errors, [undefined, undefined]);
});
