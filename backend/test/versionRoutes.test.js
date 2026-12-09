const test = require("node:test");
const assert = require("node:assert/strict");

const { pool } = require("../config/db");
const audit = require("../utils/auditLogger");
const documentAccess = require("../utils/documentAccess");

audit.logAudit = async () => {};
audit.logActivity = async () => {};
documentAccess.requireDocumentAccess = async () => {};

const router = require("../routes/versionRoutes");

function handler(path, method) {
const layer = router.stack.find(
(item) => item.route?.path === path && item.route.methods[method]
);
assert.ok(layer, `${method.toUpperCase()} ${path} route exists`);
return layer.route.stack.at(-1).handle;
}

function response() {
return {
body: undefined,
statusCode: 200,
json(data) {
this.body = data;
return this;
},
status(code) {
this.statusCode = code;
return this;
},
download() {}
};
}

async function runWithQuery(mock, callback) {
const original = pool.query;
pool.query = mock;
try {
await callback();
} finally {
pool.query = original;
}
}

const user = { id: 2, email: "owner@example.com", role: "USER" };

test("version routes require authentication", () => {
assert.ok(router.stack.some((layer) => layer.name === "authenticateToken"));
});

test("GET versions returns document version history", async () => {
const versions = [{ id: 1, version_number: 2 }];
await runWithQuery(async () => [versions], async () => {
const res = response();
await handler("/:id", "get")(
{ params: { id: "5" }, user }, res, (err) => { throw err; }
);
assert.deepEqual(res.body.data, versions);
});
});

test("GET versions forwards database errors", async () => {
    const error = new Error("database unavailable");
    await runWithQuery(async () => { throw error; }, async () => {
        let forwarded;
        await handler("/:id", "get")(
            { params: { id: "5" }, user },
            response(), (err) => { forwarded = err; }
        );
        assert.equal(forwarded, error);
    });
});
test("POST version rejects users without edit access", async () => {
await runWithQuery(async () => [[{ user_id: 9 }]], async () => {
let forwarded;
await handler("/:id", "post")(
{ params: { id: "5" }, user, body: {} },
response(), (err) => { forwarded = err; }
);
assert.equal(forwarded.statusCode, 403);
});
});

test("POST version requires an uploaded file", async () => {
await runWithQuery(async () => [[{ user_id: 2 }]], async () => {
let forwarded;
await handler("/:id", "post")(
{ params: { id: "5" }, user, body: {} },
response(), (err) => { forwarded = err; }
);
assert.equal(forwarded.statusCode, 400);
});
});

test("GET version download returns 404 when version does not exist", async () => {
await runWithQuery(async () => [[]], async () => {
let forwarded;
await handler("/:id/:versionId/download", "get")(
{ params: { id: "5", versionId: "3" }, user },
response(), (err) => { forwarded = err; }
);
assert.equal(forwarded.statusCode, 404);
});
});

test("POST restore rejects users without edit permission", async () => {
await runWithQuery(async () => [[{ user_id: 9 }]], async () => {
let forwarded;
await handler("/:id/:versionId/restore", "post")(
{ params: { id: "5", versionId: "3" }, user },
response(), (err) => { forwarded = err; }
);
assert.equal(forwarded.statusCode, 403);
});
});

test("POST restore returns 404 when version record is missing", async () => {
await runWithQuery(async (sql) => {
if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
return [[]];
}, async () => {
let forwarded;
await handler("/:id/:versionId/restore", "post")(
{ params: { id: "5", versionId: "3" }, user },
response(), (err) => { forwarded = err; }
);
assert.equal(forwarded.statusCode, 404);
});
});

test("POST restore creates a new version from an existing version record", async () => {
const calls = [];
await runWithQuery(async (sql) => {
calls.push(sql);
if (sql.includes("SELECT user_id FROM documents")) return [[{ user_id: 2 }]];
if (sql.includes("SELECT * FROM document_versions")) {
return [[{
id: 3,
version_number: 1,
file_name: "missing-source.pdf",
original_file_name: "report.pdf",
mime_type: "application/pdf",
file_size: 120
}]];
}
if (sql.includes("MAX(version_number)")) return [[{ next_version: 3 }]];
return [{ affectedRows: 1 }];
}, async () => {
const res = response();
await handler("/:id/:versionId/restore", "post")(
{ params: { id: "5", versionId: "3" }, user, ip: "127.0.0.1" },
res, (err) => { throw err; }
);
assert.ok(calls.some((sql) => sql.includes("INSERT INTO document_versions")));
assert.ok(calls.some((sql) => sql.includes("UPDATE documents")));
assert.equal(res.body.data.version, 3);
});
});


