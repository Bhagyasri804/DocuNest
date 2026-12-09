const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const audit = require("../utils/auditLogger");
audit.logAudit = async () => {};
audit.logActivity = async () => {};

const router = require("../routes/approvalRoutes");

function handler(path, method) {
    const layer = router.stack.find(
        (item) => item.route?.path === path && item.route.methods[method]
    );
    assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
    return layer.route.stack.at(-1).handle;
}

function response() {
    return {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; }
    };
}

const owner = { id: 7, role: "USER", email: "owner@test.com", name: "Owner" };
const manager = { id: 8, role: "MANAGER", email: "manager@test.com", name: "Manager" };

test("approval routes require authentication", () => {
    assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
});

test("submit returns 404 when document does not exist", async () => {
    const original = pool.query;
    pool.query = async () => [[]];
    try {
        let forwarded;
        await handler("/:id/submit", "post")(
            { params: { id: "10" }, body: {}, user: owner },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 404);
    } finally { pool.query = original; }
});

test("submit rejects users who do not own the document", async () => {
    const original = pool.query;
    pool.query = async () => [[{ id: 10, user_id: 99, approval_status: "DRAFT" }]];
    try {
        let forwarded;
        await handler("/:id/submit", "post")(
            { params: { id: "10" }, body: {}, user: owner },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 403);
    } finally { pool.query = original; }
});

test("submit rejects documents already pending", async () => {
    const original = pool.query;
    pool.query = async () => [[{ id: 10, user_id: 7, approval_status: "PENDING" }]];
    try {
        let forwarded;
        await handler("/:id/submit", "post")(
            { params: { id: "10" }, body: {}, user: owner },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    } finally { pool.query = original; }
});

test("submit creates an approval request", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        if (calls === 1) return [[{ id: 10, user_id: 7, title: "Report", approval_status: "DRAFT" }]];
        if (calls === 2) return [[]];
        return [{ insertId: 44 }];
    };
    try {
        const res = response();
        await handler("/:id/submit", "post")(
            { params: { id: "10" }, body: { comments: "Please review" }, user: owner, ip: "127.0.0.1" },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.message, "Document submitted for approval.");
        assert.equal(res.body.data.approval_id, 44);
        assert.equal(res.body.data.approval_status, "PENDING");
    } finally { pool.query = original; }
});

test("approve rejects documents that are not pending", async () => {
    const original = pool.query;
    pool.query = async () => [[{ id: 10, user_id: 7, approval_status: "DRAFT" }]];
    try {
        let forwarded;
        await handler("/:id/approve", "post")(
            { params: { id: "10" }, body: {}, user: manager },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    } finally { pool.query = original; }
});

test("approve updates a pending approval record", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        if (calls === 1) return [[{ id: 10, user_id: 7, title: "Report", approval_status: "PENDING" }]];
        if (calls === 2) return [[]];
        return [[{ id: 44 }]];
    };
    try {
        const res = response();
        await handler("/:id/approve", "post")(
            { params: { id: "10" }, body: { comments: "Approved" }, user: manager },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.message, "Document approved successfully.");
        assert.equal(res.body.data.approval_status, "APPROVED");
    } finally { pool.query = original; }
});

test("reject validates the rejection reason", async () => {
    for (const rejection_reason of [undefined, null, 123, "", "   ", "a".repeat(2001)]) {
        let forwarded;
        await handler("/:id/reject", "post")(
            { params: { id: "10" }, body: { rejection_reason }, user: manager },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 400);
    }
});

test("reject updates a pending document and trims the reason", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        if (calls === 1) return [[{ id: 10, user_id: 7, title: "Report", approval_status: "PENDING" }]];
        if (calls === 2) return [[]];
        return [[{ id: 44 }]];
    };
    try {
        const res = response();
        await handler("/:id/reject", "post")(
            { params: { id: "10" }, body: { rejection_reason: "  Needs changes  " }, user: manager },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.message, "Document rejected.");
        assert.equal(res.body.data.rejection_reason, "Needs changes");
        assert.equal(res.body.data.approval_status, "REJECTED");
    } finally { pool.query = original; }
});

test("GET pending returns approval records", async () => {
    const original = pool.query;
    pool.query = async () => [[{ id: 10, title: "Report", approval_status: "PENDING" }]];
    try {
        const res = response();
        await handler("/pending", "get")(
            { user: manager }, res, (err) => { throw err; }
        );
        assert.equal(res.body.data[0].approval_status, "PENDING");
    } finally { pool.query = original; }
});

test("GET history denies users without document access", async () => {
    const original = pool.query;
    pool.query = async () => [[]];
    try {
        let forwarded;
        await handler("/:id/history", "get")(
            { params: { id: "10" }, user: owner },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded?.statusCode, 403);
    } finally { pool.query = original; }
});

test("GET history returns records for document owners", async () => {
    const original = pool.query;
    let calls = 0;
    pool.query = async () => {
        calls++;
        return calls === 1
            ? [[{ user_id: 7 }]]
            : [[{ id: 44, status: "APPROVED" }]];
    };
    try {
        const res = response();
        await handler("/:id/history", "get")(
            { params: { id: "10" }, user: owner },
            res, (err) => { throw err; }
        );
        assert.equal(res.body.data[0].status, "APPROVED");
    } finally { pool.query = original; }
});
