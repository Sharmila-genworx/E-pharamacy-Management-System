const { pool } = require('../config/db');

// Direct purchase - add product directly to order
exports.addToOrder = async (req, res) => {
  try {
    console.log('=== DIRECT PURCHASE REQUEST ===');
    console.log('Request body:', req.body);
    console.log('User:', req.user);

    const { medicine_id, quantity = 1, notes } = req.body;
    
    if (!medicine_id) {
      return res.status(400).json({ error: 'Medicine ID is required' });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User must be authenticated for direct purchase' });
    }

    // Verify medicine exists and get its details
    const [medicineRows] = await pool.query(
      'SELECT id, name, price, stock FROM medicines WHERE id = ?', 
      [medicine_id]
    );
    
    if (medicineRows.length === 0) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    const medicine = medicineRows[0];
    
    // Check stock availability
    if (medicine.stock < quantity) {
      return res.status(400).json({ 
        error: `Insufficient stock. Available: ${medicine.stock}, Requested: ${quantity}` 
      });
    }

    // Calculate total amount
    const total_amount = medicine.price * quantity;

    // Create order immediately
    const [orderResult] = await pool.query(
      'INSERT INTO orders (user_id, total_amount, status, payment_status, notes, date_created) VALUES (?, ?, ?, ?, ?, NOW())',
      [req.user.id, total_amount, 'Pending', 'pending', notes || null]
    );
    const orderId = orderResult.insertId;

    // Add order item
    await pool.query(
      'INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)',
      [orderId, medicine_id, quantity, medicine.price]
    );

    // Create payment record
    await pool.query(
      'INSERT INTO payments (order_id, amount, status, created_at) VALUES (?, ?, ?, NOW())',
      [orderId, total_amount, 'pending']
    );

    // Update medicine stock
    await pool.query(
      'UPDATE medicines SET stock = stock - ? WHERE id = ?',
      [quantity, medicine_id]
    );

    console.log('Direct purchase completed. Order ID:', orderId);
    
    res.json({ 
      message: 'Product added to order successfully',
      orderId,
      total_amount,
      quantity,
      medicine_name: medicine.name
    });

  } catch (err) {
    console.error('Direct purchase error:', err);
    res.status(500).json({ error: 'Failed to process direct purchase' });
  }
};

// Get user's pending orders
exports.getPendingOrders = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User must be authenticated' });
    }

    const [orders] = await pool.query(
      `SELECT o.*, oi.medicine_id, oi.quantity, oi.price as item_price,
              m.name as medicine_name, m.image_url
       FROM orders o
       JOIN order_items oi ON o.order_id = oi.order_id
       JOIN medicines m ON oi.medicine_id = m.id
       WHERE o.user_id = ? AND o.status = 'Pending'
       ORDER BY o.date_created DESC`,
      [req.user.id]
    );

    res.json({ orders });
  } catch (err) {
    console.error('Get pending orders error:', err);
    res.status(500).json({ error: err.message });
  }
}; 