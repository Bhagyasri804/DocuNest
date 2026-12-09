const test = require("node:test");
const assert = require("node:assert/strict");

const errorMiddleware = require("../middleware/errorMiddleware");
const AppError = require("../utils/AppError");

function execute(error, options = {}) {
    let response;
    let forwardedError;

    const res = {
        headersSent: options.headersSent || false,
        status(code) {
            response = { statusCode: code };
            return this;
        },
        json(body) {
            response.body = body;
            return this;
        },
    };

    errorMiddleware(
        error,
        { id: "request-123", path: "/api/test" },
        res,
        (nextError) => {
            forwardedError = nextError;
        },
    );

    return { response, forwardedError };
}

test("returns operational application errors", () => {
    const result = execute(new AppError("Not allowed", 403));
    assert.equal(result.response.statusCode, 403);
    assert.equal(result.response.body.message, "Not allowed");
});

test("handles invalid JSON errors", () => {
    const result = execute({ type: "entity.parse.failed" });
    assert.equal(result.response.statusCode, 400);
    assert.equal(result.response.body.message, "Invalid JSON request body.");
});

test("handles oversized request errors", () => {
    const result = execute({ type: "entity.too.large" });
    assert.equal(result.response.statusCode, 413);
});

test("handles oversized file uploads", () => {
    const result = execute({ code: "LIMIT_FILE_SIZE" });
    assert.equal(result.response.statusCode, 413);
});

test("handles Multer errors", () => {
    const result = execute({ name: "MulterError" });
    assert.equal(result.response.statusCode, 400);
});

test("handles database connection errors", () => {
    const result = execute({ code: "ECONNREFUSED" });
    assert.equal(result.response.statusCode, 503);
});

test("handles database conflicts", () => {
    const result = execute({ code: "ER_DUP_ENTRY" });
    assert.equal(result.response.statusCode, 409);
});

test("hides unexpected internal error messages", () => {
    const result = execute(new Error("Sensitive database details"));
    assert.equal(result.response.statusCode, 500);
    assert.equal(result.response.body.message, "An unexpected error occurred.");
});

test("includes request ID in the response", () => {
    const result = execute(new AppError("Invalid", 400));
    assert.equal(result.response.body.requestId, "request-123");
});

test("includes validation errors in bad request responses", () => {
    const error = new AppError("Request validation failed", 400);
    error.errors = [{ field: "body.email", message: "is required" }];

    const result = execute(error);
    assert.deepEqual(result.response.body.errors, error.errors);
});

test("includes path for not found errors", () => {
    const error = new AppError("Route not found", 404);
    error.path = "/missing";

    const result = execute(error);
    assert.equal(result.response.body.path, "/missing");
});

test("forwards errors when response headers are already sent", () => {
    const error = new Error("Already sent");
    const result = execute(error, { headersSent: true });

    assert.equal(result.forwardedError, error);
    assert.equal(result.response, undefined);
});
