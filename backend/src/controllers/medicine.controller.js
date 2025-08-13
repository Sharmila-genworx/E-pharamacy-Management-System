// d:/Angular-Frontend(Backup)/backend/src/controllers/medicine.controller.js
const { pool } = require('../config/db');

// Get all medicines (with optional search and pagination)
exports.getAllMedicines = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 100 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM medicines';
    let countQuery = 'SELECT COUNT(*) as total FROM medicines';
    let params = [];
    let countParams = [];
    
    if (search) {
      query += ' WHERE name LIKE ? OR generic_name LIKE ? OR category LIKE ?';
      countQuery += ' WHERE name LIKE ? OR generic_name LIKE ? OR category LIKE ?';
      const searchParam = `%${search}%`;
      params = [searchParam, searchParam, searchParam];
      countParams = [searchParam, searchParam, searchParam];
    }
    
    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    
    const [rows] = await pool.query(query, params);
    const [count] = await pool.query(countQuery, countParams);
    
    res.json({ medicines: rows, total: count[0].total });
  } catch (err) {
    console.error('Error getting medicines:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get a single medicine by ID
exports.getMedicineById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    if (rows.length) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'Medicine not found' });
    }
  } catch (err) {
    console.error('Error getting medicine by ID:', err);
    res.status(500).json({ error: err.message });
  }
};

// Add a new medicine
exports.addMedicine = async (req, res) => {
  try {
    const { 
      name, 
      generic_name, 
      dosage, 
      category, 
      description, 
      price, 
      stock, 
      image_url, 
      prescription_required, 
      manufacturer, 
      status,
      expiry_date
    } = req.body;
    
    // Validation
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ error: 'Name, price, and stock are required' });
    }
    
    const [result] = await pool.query(
      `INSERT INTO medicines (
        name, generic_name, dosage, category, description, price, stock, 
        image_url, prescription_required, manufacturer, status, expiry_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, generic_name || '', dosage || '', category || '', description || '', 
        price, stock, image_url || '', prescription_required || false, 
        manufacturer || '', status || 'active', expiry_date || null
      ]
    );
    
    res.status(201).json({ 
      message: 'Medicine added successfully',
      id: result.insertId 
    });
  } catch (err) {
    console.error('Error adding medicine:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update a medicine (full update)
exports.updateMedicine = async (req, res) => {
  try {
    const { 
      name, 
      generic_name, 
      dosage, 
      category, 
      description, 
      price, 
      stock, 
      image_url, 
      prescription_required, 
      manufacturer, 
      status,
      expiry_date
    } = req.body;
    
    // Check if medicine exists
    const [existing] = await pool.query('SELECT id FROM medicines WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    // Validation
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ error: 'Name, price, and stock are required' });
    }
    
    await pool.query(
      `UPDATE medicines SET 
        name = ?, generic_name = ?, dosage = ?, category = ?, description = ?, 
        price = ?, stock = ?, image_url = ?, prescription_required = ?, 
        manufacturer = ?, status = ?, expiry_date = ?
      WHERE id = ?`,
      [
        name, generic_name || '', dosage || '', category || '', description || '', 
        price, stock, image_url || '', prescription_required || false, 
        manufacturer || '', status || 'active', expiry_date || null,
        req.params.id
      ]
    );
    
    res.json({ message: 'Medicine updated successfully' });
  } catch (err) {
    console.error('Error updating medicine:', err);
    res.status(500).json({ error: err.message });
  }
};

// Delete a medicine
exports.deleteMedicine = async (req, res) => {
  try {
    // Check if medicine exists
    const [existing] = await pool.query('SELECT id FROM medicines WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    await pool.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
    res.json({ message: 'Medicine deleted successfully' });
  } catch (err) {
    console.error('Error deleting medicine:', err);
    res.status(500).json({ error: err.message });
  }
};
