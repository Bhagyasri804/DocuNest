const { randomUUID } = require("node:crypto");

function requestLogger(req, res, next) {
    req.requestId = randomUUID();
    res.setHeader("X-Request-Id", req.requestId);
    const startedAt = process.hrtime.bigint();
    const requestPath = (req.path || "/").split(/[?#]/, 1)[0].replace(
        /(?:^|\/)eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+(?=\/|$)/g,
        "/[REDACTED]",
    );

    res.on("finish", () => {
        const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
        const timestamp = new Date().toISOString();
        console.log(
            `[${timestamp}] ${req.requestId} ${req.method} ${requestPath} ${res.statusCode} ${durationMs.toFixed(2)}ms`,
        );
    });

    next();
}

module.exports = requestLogger;
