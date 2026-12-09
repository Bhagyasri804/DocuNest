const test = require("node:test");
const assert = require("node:assert/strict");

const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginationResponse } = require("../utils/apiResponse");

test("asyncHandler forwards request, response, and next to handler", async () => {
    const req = { id: 1 };
    const res = { statusCode: 200 };
    let received;

    const wrapped = asyncHandler((request, response, next) => {
        received = { request, response, next };
    });

    const next = () => {};
    await wrapped(req, res, next);

    assert.deepEqual(received, { request: req, response: res, next });
});

test("asyncHandler forwards asynchronous errors to next", async () => {
    const expectedError = new Error("Async failure");
    let forwardedError;

    const wrapped = asyncHandler(async () => {
        throw expectedError;
    });

    await wrapped({}, {}, (error) => {
        forwardedError = error;
    });

    assert.equal(forwardedError, expectedError);
});

test("asyncHandler forwards synchronous handler errors to next", async () => {
    const expectedError = new Error("Sync failure");
    let forwardedError;

    const wrapped = asyncHandler(() => {
        throw expectedError;
    });

    await wrapped({}, {}, (error) => {
        forwardedError = error;
    });

    assert.equal(forwardedError, expectedError);
});

test("asyncHandler returns the handler result", async () => {
    const wrapped = asyncHandler(() => "completed");

    assert.equal(await wrapped({}, {}, () => {}), "completed");
});

test("successResponse uses default values", () => {
    assert.deepEqual(successResponse(), {
        success: true,
        message: "Request successful",
        data: null
    });
});

test("successResponse includes custom message and data", () => {
    const data = { id: 1, name: "Document" };

    assert.deepEqual(successResponse("Created", data), {
        success: true,
        message: "Created",
        data
    });
});

test("successResponse converts undefined data to null", () => {
    assert.equal(successResponse("Success", undefined).data, null);
});

test("successResponse omits absent metadata", () => {
    assert.equal(Object.hasOwn(successResponse("Success", {}), "meta"), false);
});

test("successResponse includes provided metadata", () => {
    const meta = { requestId: "req-123" };

    assert.deepEqual(successResponse("Success", [], meta).meta, meta);
});

test("successResponse falls back for blank messages", () => {
    assert.equal(successResponse("   ").message, "Request successful");
});

test("paginationResponse calculates page details correctly", () => {
    const result = paginationResponse([{ id: 1 }], 2, 10, 25);

    assert.equal(result.currentPage, 2);
    assert.equal(result.pageSize, 10);
    assert.equal(result.totalItems, 25);
    assert.equal(result.totalPages, 3);
    assert.equal(result.hasNextPage, true);
    assert.equal(result.hasPreviousPage, true);
});

test("paginationResponse normalizes invalid values and non-array data", () => {
    const result = paginationResponse(null, 0, -5, -1);

    assert.deepEqual(result, {
        success: true,
        message: "Request successful",
        data: [],
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
    });
});

test("paginationResponse handles the final page without a next page", () => {
    const result = paginationResponse([1, 2], 3, 10, 25);

    assert.equal(result.hasNextPage, false);
    assert.equal(result.hasPreviousPage, true);
});
