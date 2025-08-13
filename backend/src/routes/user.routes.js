const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

// Use environment variables for secrets
const ACCESS_SECRET = process.env.ACCESS_SECRET || 'ACCESS_SECRET';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'REFRESH_SECRET';

// Helper for cookie options: use 'none' and secure for HTTPS, 'lax' for HTTP
function getCookieOptions(req) {
  // Always use recommended settings for local development
  return { httpOnly: true, maxAge: 15 * 60 * 1000, sameSite: 'lax', secure: false };
}

// Signup route
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    // Check if user already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(409).json({ error: 'User already exists with this email.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, is_active, is_verified) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, 'customer', 1, 0]
    );
    const userId = result.insertId;

    // Generate tokens
    const accessToken = jwt.sign({ id: userId, email }, ACCESS_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: userId, email }, REFRESH_SECRET, { expiresIn: '7d' });

    // Store refresh token in DB
    await pool.query('INSERT INTO jwt_tokens (user_id, token) VALUES (?, ?)', [userId, refreshToken]);

    // Set access token as cookie
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000
    });
    res.json({ message: 'Signup successful' });
// Admin login route
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND role = ?', [email, 'admin']);
    if (!users.length) return res.status(401).json({ message: 'Invalid credentials or not an admin' });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = jwt.sign({ id: user.id, email, role: 'admin' }, ACCESS_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user.id, email, role: 'admin' }, REFRESH_SECRET, { expiresIn: '7d' });

    await pool.query('DELETE FROM jwt_tokens WHERE user_id = ?', [user.id]);
    await pool.query('INSERT INTO jwt_tokens (user_id, token) VALUES (?, ?)', [user.id, refreshToken]);

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000
    });
    res.json({ message: 'Admin login successful' });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: err.message });
  }
});
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    // Only return customers (non-admin users) for customer management
    const [results] = await pool.query('SELECT * FROM users WHERE role != "admin" ORDER BY created_at DESC');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!users.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = jwt.sign({ id: user.id, email }, ACCESS_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user.id, email }, REFRESH_SECRET, { expiresIn: '7d' });

    // Remove any old refresh tokens for this user (optional for security)
    await pool.query('DELETE FROM jwt_tokens WHERE user_id = ?', [user.id]);
    // Insert new refresh token
    await pool.query('INSERT INTO jwt_tokens (user_id, token) VALUES (?, ?)', [user.id, refreshToken]);

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000
    });
    res.json({ message: 'Login successful' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Refresh token endpoint
// Refresh token endpoint (replace old refresh token in DB)
router.post('/refresh-token', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token provided' });

    // Check if refresh token exists and is not blacklisted
    const [rows] = await pool.query('SELECT * FROM jwt_tokens WHERE token = ? AND blacklisted = 0', [refreshToken]);
    if (!rows.length) return res.status(403).json({ message: 'Invalid refresh token' });

    let payload;
    try {
      payload = jwt.verify(refreshToken, REFRESH_SECRET);
    } catch (err) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    // Remove old refresh token
    await pool.query('DELETE FROM jwt_tokens WHERE token = ?', [refreshToken]);

    // Generate new tokens
    const newAccessToken = jwt.sign({ id: payload.id, email: payload.email }, ACCESS_SECRET, { expiresIn: '15m' });
    const newRefreshToken = jwt.sign({ id: payload.id, email: payload.email }, REFRESH_SECRET, { expiresIn: '7d' });

    // Store new refresh token in DB
    await pool.query('INSERT INTO jwt_tokens (user_id, token) VALUES (?, ?)', [payload.id, newRefreshToken]);

    // Set new access token as cookie
    res.cookie('access_token', newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000
    });
    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    console.error('Refresh error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    // Get refresh token from request body (not cookie)
    const { refreshToken } = req.body;
    if (refreshToken) {
      // Blacklist the refresh token
      await pool.query('UPDATE jwt_tokens SET blacklisted = 1 WHERE token = ?', [refreshToken]);
    }
    res.clearCookie('access_token');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
router.put('/user', async (req, res) => {
  try {
    const token = req.cookies['access_token'];
    if (!token) return res.status(401).json({ message: 'Not authenticated' });
    let payload;
    try {
      payload = jwt.verify(token, ACCESS_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    const userId = payload.id;

    // Debug log to see what data is received from the frontend
    console.log('Profile update body:', req.body);

    const { name, email, phone, address } = req.body;

    // Update user fields in the database
    const updateFields = [];
    const updateValues = [];
    
    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }

    if (updateFields.length > 0) {
      updateValues.push(userId);
      await pool.query(
        `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
        updateValues
      );
    }

    // Fetch and return the updated user for frontend sync
    const [users] = await pool.query(
      'SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?',
      [userId]
    );
    res.json({ message: 'Profile updated successfully', user: users[0] });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get current user info
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies['access_token'];
    if (!token) return res.status(401).json({ message: 'Not authenticated' });
    let payload;
    try {
      payload = jwt.verify(token, ACCESS_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    const userId = payload.id;
    const [users] = await pool.query('SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?', [userId]);
    if (!users.length) return res.status(404).json({ message: 'User not found' });
    res.json(users[0]);
  } catch (err) {
    console.error('Me endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;