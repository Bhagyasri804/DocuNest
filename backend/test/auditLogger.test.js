const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const { logAudit, logActivity } = require("../utils/auditLogger");

async function withQueryMock(mock, callback) {
    const originalQuery = pool.query;
    pool.query = mock;

    try {
        await callback();
    } finally {
        pool.query = originalQuery;
    }
}

test("logAudit inserts audit details with default values", async () => {
    await withQueryMock(async (sql, values) => {
        assert.match(sql, /INSERT INTO audit_logs/);
        assert.deepEqual(values, [
            null, null, "DOCUMENT_CREATED", null, null, null, "SUCCESS", "null"
        ]);
    }, async () => {
        await logAudit({ action: "DOCUMENT_CREATED" });
    });
});

test("logAudit serializes object details", async () => {
    await withQueryMock(async (sql, values) => {
        assert.equal(values[7], JSON.stringify({ source: "test" }));
    }, async () => {
        await logAudit({
            action: "DOCUMENT_UPDATED",
            details: { source: "test" }
        });
    });
});

test("logAudit preserves string details", async () => {
    await withQueryMock(async (sql, values) => {
        assert.equal(values[7], "manual update");
    }, async () => {
        await logAudit({
            action: "DOCUMENT_UPDATED",
            details: "manual update"
        });
    });
});

test("logAudit handles database errors without rejecting", async () => {
    const originalError = console.error;
    console.error = () => {};

    try {
        await withQueryMock(async () => {
            throw new Error("Database unavailable");
        }, async () => {
            await assert.doesNotReject(
                logAudit({ action: "DOCUMENT_CREATED" })
            );
        });
    } finally {
        console.error = originalError;
    }
});

test("logActivity inserts activity details with defaults", async () => {
    await withQueryMock(async (sql, values) => {
        assert.match(sql, /INSERT INTO activity_logs/);
        assert.deepEqual(values, [
            null, 7, "DOCUMENT_VIEWED", "null"
        ]);
    }, async () => {
        await logActivity({
            userId: 7,
            action: "DOCUMENT_VIEWED"
        });
    });
});

test("logActivity serializes object details", async () => {
    await withQueryMock(async (sql, values) => {
        assert.equal(values[3], JSON.stringify({ page: 2 }));
    }, async () => {
        await logActivity({
            documentId: 12,
            userId: 7,
            action: "DOCUMENT_DOWNLOADED",
            details: { page: 2 }
        });
    });
});

test("logActivity handles database errors without rejecting", async () => {
    const originalError = console.error;
    console.error = () => {};

    try {
        await withQueryMock(async () => {
            throw new Error("Database unavailable");
        }, async () => {
            await assert.doesNotReject(
                logActivity({ userId: 7, action: "DOCUMENT_VIEWED" })
            );
        });
    } finally {
        console.error = originalError;
    }
});

