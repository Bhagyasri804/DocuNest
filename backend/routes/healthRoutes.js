const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DocuNest backend is healthy",
        status: "UP",
        timestamp: new Date().toISOString()
    });
});

router.get("/ready", async (req, res) => {
    try {
        const { pool } = require("../config/db");
        await pool.query({ sql: "SELECT 1", timeout: 3000 });
        return res.json({ success: true, status: "READY" });
    } catch {
        return res.status(503).json({ success: false, status: "NOT_READY" });
    }
});

module.exports = router;