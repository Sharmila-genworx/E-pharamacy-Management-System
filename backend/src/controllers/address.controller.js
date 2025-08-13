const { pool } = require('../config/db');

// Get all addresses for a user
exports.getUserAddresses = async (req, res) => {
  const userId = req.user.id;
  try {
    const [rows] = await pool.query('SELECT * FROM addresses WHERE user_id = ?', [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add a new address
exports.addAddress = async (req, res) => {
  const userId = req.user.id;
  const { street, city, state, zipcode, country } = req.body;
  try {
    await pool.query(
      'INSERT INTO addresses (user_id, street, city, state, zipcode, country) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, street, city, state, zipcode, country]
    );
    res.json({ message: 'Address saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};