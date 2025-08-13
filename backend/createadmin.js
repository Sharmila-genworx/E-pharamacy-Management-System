require('dotenv').config();
const { pool } = require('./src/config/db');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Sharmi138@';
const ADMIN_NAME = process.env.ADMIN_NAME || 'System Administrator';

const seedAdmin = async () => {
  try {
    // Check if admin exists
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [ADMIN_EMAIL]);
    if (rows.length > 0) {
      console.log('⏩ Admin user already exists');
      return;
    }
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, is_active, is_verified, created_at, updated_at) VALUES (UUID(), ?, ?, ?, 'admin', TRUE, TRUE, NOW(), NOW())`,
      [ADMIN_NAME, ADMIN_EMAIL, hashedPassword]
    );
    console.log('✅ Admin user seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
  } finally {
    try {
      await pool.end();
    } catch (e) {
      console.error('❌ Error closing DB pool:', e);
    }
    process.exit();
  }
};

if (process.env.NODE_ENV !== 'production') {
  seedAdmin();
} else {
  console.log('⚠ Admin seeding skipped in production');
}
