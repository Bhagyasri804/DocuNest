const { pool } = require('../config/db');
const AppError = require('./AppError');

async function documentAccess(id, user) {
    if (!Number.isSafeInteger(id) || id < 1) throw new AppError('Invalid document ID.', 400);
    const [rows] = await pool.query(`
        SELECT d.user_id, s.permission FROM documents d
        LEFT JOIN document_shares s ON s.document_id = d.id AND s.shared_with = ?
        WHERE d.id = ?`, [user.id, id]);
    if (!rows.length) return null;
    if (user.role === 'ADMIN') return 'ADMIN';
    if (Number(rows[0].user_id) === Number(user.id)) return 'OWNER';
    return rows[0].permission || null;
}

async function requireDocumentAccess(id, user, allowed) {
    const permission = await documentAccess(id, user);
    if (!permission || (allowed && !allowed.includes(permission))) {
        throw new AppError('You do not have access to this document.', 403);
    }
    return permission;
}
module.exports = { documentAccess, requireDocumentAccess };
