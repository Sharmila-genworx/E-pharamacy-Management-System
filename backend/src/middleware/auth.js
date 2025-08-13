const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const ACCESS_SECRET = process.env.ACCESS_SECRET || 'ACCESS_SECRET';

module.exports = async function (req, res, next) {
  // Check for access token in HTTP-only cookie or Authorization header
  let token = req.cookies && req.cookies.access_token;
  if (!token && req.headers.authorization) {
    // Support Bearer token
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      token = parts[1];
    }
  }
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    console.log('Token:', token);
    console.log('Secret:', ACCESS_SECRET);
    const decoded = jwt.verify(token, ACCESS_SECRET);
    // Ensure decoded contains 'id'. If not, fetch user from DB using email/username
    if (!decoded.id) {
      // Try to get user from DB using email or username in token
      let userRow;
      if (decoded.email) {
        [userRow] = await pool.query('SELECT id FROM users WHERE email = ?', [decoded.email]);
      } else if (decoded.username) {
        [userRow] = await pool.query('SELECT id FROM users WHERE username = ?', [decoded.username]);
      }
      if (userRow && userRow.length > 0) {
        decoded.id = userRow[0].id;
      } else {
        return res.status(401).json({ message: 'User not found in DB' });
      }
    }
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT Error:', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
};