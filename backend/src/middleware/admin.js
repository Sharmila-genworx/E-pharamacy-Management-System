// Admin middleware: checks if user is admin
const { pool } = require('../config/db');

module.exports = async (req, res, next) => {
  try {
    // req.user should be set by auth middleware
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    // Query user role from DB
    const [rows] = await pool.query('SELECT role FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length || rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Admin verification failed' });
  }
};
