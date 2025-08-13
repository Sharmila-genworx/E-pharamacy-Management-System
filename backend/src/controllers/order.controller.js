
const { pool } = require('../config/db');

// Get all orders (admin) with filtering and pagination
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;
    const offset = (page - 1) * limit;

    let query = `
      SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ' AND o.status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (u.name LIKE ? OR o.order_id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY o.date_created DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [orders] = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total 
      FROM orders o 
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const countParams = [];

    if (status && status !== 'all') {
      countQuery += ' AND o.status = ?';
      countParams.push(status);
    }

    if (search) {
      countQuery += ' AND (u.name LIKE ? OR o.order_id LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      orders,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(countResult[0].total / limit),
        total_items: countResult[0].total,
        items_per_page: limit
      }
    });

  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch orders',
      message: err.message 
    });
  }
};

// Get all orders (with user and payment info)
exports.getAllOrdersWithDetails = async (req, res) => {
  try {
    const [orders] = await pool.query(`SELECT * FROM orders ORDER BY date_created DESC`);
    const orderIds = orders.map(o => o.order_id);
    let items = [], prescriptions = [], payments = [];
    
    if (orderIds.length) {
      [items] = await pool.query('SELECT * FROM order_items WHERE order_id IN (?)', [orderIds]);
      [prescriptions] = await pool.query('SELECT * FROM prescriptions WHERE order_id IN (?)', [orderIds]);
      [payments] = await pool.query('SELECT * FROM payments WHERE order_id IN (?)', [orderIds]);
    }
    
    const ordersWithDetails = orders.map(order => ({
      ...order,
      items: items.filter(i => i.order_id === order.order_id),
      prescriptions: prescriptions.filter(p => p.order_id === order.order_id),
      payments: payments.filter(pay => pay.order_id === order.order_id)
    }));
    
    res.json(ordersWithDetails);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new order with complete workflow
exports.createOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { user_id, total_amount, items, shipping_address, notes } = req.body;
    
    // Validate required fields
    let errorMessages = [];
    if (!user_id) errorMessages.push('Missing user_id');
    if (!total_amount) errorMessages.push('Missing total_amount');
    if (!Array.isArray(items) || items.length === 0) errorMessages.push('Missing or empty items array');
    if (errorMessages.length) {
      return res.status(400).json({ error: errorMessages, payload: req.body });
    }

    await connection.beginTransaction();

    // Validate user exists
    const [[user]] = await connection.execute('SELECT * FROM users WHERE id = ?', [user_id]);
    if (!user) {
      await connection.rollback();
      return res.status(400).json({ error: ['Invalid user_id'], user_id });
    }

    // Check if prescription required
    let prescriptionRequired = false;
    for (const item of items) {
      let itemErrors = [];
      if (!item.medicine_id) itemErrors.push('Missing medicine_id');
      if (!item.quantity) itemErrors.push('Missing quantity');
      if (!item.price) itemErrors.push('Missing price');
      if (itemErrors.length) {
        await connection.rollback();
        return res.status(400).json({ error: itemErrors, item });
      }
      
      const [[med]] = await connection.execute('SELECT * FROM medicines WHERE id = ?', [item.medicine_id]);
      if (!med) {
        await connection.rollback();
        return res.status(400).json({ error: [`Invalid medicine_id: ${item.medicine_id}`], item });
      }
      
      if (med.prescription_required) {
        prescriptionRequired = true;
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Insert order with appropriate status
    const initialStatus = prescriptionRequired ? 'RX Pending' : 'Pending';
    const [result] = await connection.execute(
      'INSERT INTO orders (user_id, total_amount, status, payment_status, notes, date_created, created_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
      [user_id, total_amount, initialStatus, 'pending', notes || null]
    );
    const orderId = result.insertId;

    // Insert order items
    for (const item of items) {
      await connection.execute(
        'INSERT INTO order_items (order_id, medicine_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
        [orderId, item.medicine_id, item.quantity, item.price]
      );
    }

    // Insert payment record
    await connection.execute(
      'INSERT INTO payments (order_id, amount, status, created_at) VALUES (?, ?, ?, NOW())',
      [orderId, total_amount, 'pending']
    );

    // Add to status history
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
      [orderId, initialStatus, 'Order created', user_id]
    );

    await connection.commit();

    // Return the created order with all details
    const [[order]] = await connection.execute('SELECT * FROM orders WHERE order_id = ?', [orderId]);
    const [orderItems] = await connection.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    const [payments] = await connection.execute('SELECT * FROM payments WHERE order_id = ?', [orderId]);
    
    res.status(201).json({ 
      success: true,
      message: 'Order created successfully',
      order, 
      items: orderItems, 
      payments,
      prescription_required: prescriptionRequired
    });
    
  } catch (err) {
    await connection.rollback();
    console.error('Create order error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create order',
      message: err.message 
    });
  } finally {
    connection.release();
  }
};

// Update order status with history tracking
exports.updateOrderStatus = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { orderId } = req.params;
    const { status, notes } = req.body;
    const admin_id = req.user?.id || 1; // Default to admin ID 1 if not available

    await connection.beginTransaction();

    // Validate order exists
    const [[order]] = await connection.execute('SELECT * FROM orders WHERE order_id = ?', [orderId]);
    if (!order) {
      await connection.rollback();
      return res.status(404).json({ 
        success: false,
        error: 'Order not found' 
      });
    }

    // Update order status
    await connection.execute(
      'UPDATE orders SET status = ?, updated_at = NOW() WHERE order_id = ?',
      [status, orderId]
    );

    // Add to status history
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
      [orderId, status, notes || `Status changed to ${status}`, admin_id]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order_id: orderId,
      new_status: status
    });

  } catch (err) {
    await connection.rollback();
    console.error('Update order status error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to update order status',
      message: err.message
    });
  } finally {
    connection.release();
  }
};

// Update prescription status
exports.updatePrescriptionStatus = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { prescriptionId } = req.params;
    const { status, admin_notes } = req.body;
    const admin_id = req.user?.id || 1;

    await connection.beginTransaction();

    // Update prescription status
    await connection.execute(
      'UPDATE prescriptions SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
      [status, admin_notes, admin_id, prescriptionId]
    );

    // Get prescription details
    const [[prescription]] = await connection.execute(
      'SELECT * FROM prescriptions WHERE id = ?',
      [prescriptionId]
    );

    if (prescription) {
      // Update order status based on prescription approval
      const newOrderStatus = status === 'approved' ? 'Confirmed' : 'Cancelled';
      await connection.execute(
        'UPDATE orders SET status = ? WHERE order_id = ?',
        [newOrderStatus, prescription.order_id]
      );

      // Add to order status history
      await connection.execute(
        'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
        [prescription.order_id, newOrderStatus, `Prescription ${status}`, admin_id]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: `Prescription ${status} successfully`,
      prescription_id: prescriptionId,
      order_id: prescription?.order_id
    });

  } catch (err) {
    await connection.rollback();
    console.error('Update prescription status error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to update prescription status',
      message: err.message
    });
  } finally {
    connection.release();
  }
};

// Approve prescription (admin)
exports.approveOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
    const { prescription_id } = req.body;
    const admin_id = req.user?.id || 1;

    await connection.beginTransaction();

    // Update prescription status
    await connection.execute(
      'UPDATE prescriptions SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
      ['approved', admin_id, prescription_id]
    );

    // Update order status
    await connection.execute(
      'UPDATE orders SET status = ? WHERE order_id = ?',
      ['Confirmed', id]
    );

    // Add to order status history
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
      [id, 'Confirmed', 'Prescription approved', admin_id]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Prescription approved successfully'
    });

  } catch (err) {
    await connection.rollback();
    console.error('Approve prescription error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to approve prescription',
      message: err.message
    });
  } finally {
    connection.release();
  }
};

// Cancel order (user)
exports.cancelOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const user_id = req.user?.id || 1;

    await connection.beginTransaction();

    // Update order status
    await connection.execute(
      'UPDATE orders SET status = ? WHERE order_id = ?',
      ['Cancelled', id]
    );

    // Add to status history
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
      [id, 'Cancelled', reason || 'Order cancelled by user', user_id]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });

  } catch (err) {
    await connection.rollback();
    console.error('Cancel order error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel order',
      message: err.message
    });
  } finally {
    connection.release();
  }
};

// Get order details by ID
exports.getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Get order with customer details
    const [[order]] = await pool.execute(`
      SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.order_id = ?
    `, [id]);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Get order items with medicine details
    const [orderItems] = await pool.execute(`
      SELECT oi.*, m.name as medicine_name, m.generic_name, m.prescription_required
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      WHERE oi.order_id = ?
    `, [id]);

    // Get prescriptions
    const [prescriptions] = await pool.execute(`
      SELECT p.*, m.name as medicine_name
      FROM prescriptions p
      JOIN medicines m ON p.medicine_id = m.id
      WHERE p.order_id = ?
    `, [id]);

    // Get status history
    const [statusHistory] = await pool.execute(`
      SELECT osh.*, u.name as changed_by_name
      FROM order_status_history osh
      LEFT JOIN users u ON osh.changed_by = u.id
      WHERE osh.order_id = ?
      ORDER BY osh.changed_at DESC
    `, [id]);

    res.json({
      success: true,
      order,
      items: orderItems,
      prescriptions,
      status_history: statusHistory
    });

  } catch (err) {
    console.error('Get order details error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order details',
      message: err.message
    });
  }
};

// Get user orders (customer)
exports.getUserOrders = async (req, res) => {
  try {
    const user_id = req.user.id;

    const [orders] = await pool.execute(`
      SELECT o.*, 
             COUNT(oi.id) as item_count,
             COUNT(p.id) as prescription_count
      FROM orders o
      LEFT JOIN order_items oi ON o.order_id = oi.order_id
      LEFT JOIN prescriptions p ON o.order_id = p.order_id
      WHERE o.user_id = ?
      GROUP BY o.order_id
      ORDER BY o.date_created DESC
    `, [user_id]);

    res.json({
      success: true,
      orders
    });

  } catch (err) {
    console.error('Get user orders error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user orders',
      message: err.message
    });
  }
};

// Upload prescription
exports.uploadPrescription = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
    const { medicine_id, prescription_image, notes } = req.body;
    const user_id = req.user.id;

    await connection.beginTransaction();

    // Validate order exists and belongs to user
    const [[order]] = await connection.execute(
      'SELECT * FROM orders WHERE order_id = ? AND user_id = ?',
      [id, user_id]
    );

    if (!order) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        error: 'Order not found or access denied'
      });
    }

    // Validate medicine exists in order
    const [[orderItem]] = await connection.execute(
      'SELECT * FROM order_items WHERE order_id = ? AND medicine_id = ?',
      [id, medicine_id]
    );

    if (!orderItem) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        error: 'Medicine not found in order'
      });
    }

    // Check if prescription already exists
    const [[existingPrescription]] = await connection.execute(
      'SELECT * FROM prescriptions WHERE order_id = ? AND medicine_id = ?',
      [id, medicine_id]
    );

    if (existingPrescription) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        error: 'Prescription already uploaded for this medicine'
      });
    }

    // Insert prescription
    const [result] = await connection.execute(
      'INSERT INTO prescriptions (user_id, order_id, medicine_id, prescription_image, status, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [user_id, id, medicine_id, prescription_image, 'pending', notes || null]
    );

    // Update order status to RX Pending if not already
    if (order.status === 'Pending') {
      await connection.execute(
        'UPDATE orders SET status = ? WHERE order_id = ?',
        ['RX Pending', id]
      );

      // Add to status history
      await connection.execute(
        'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
        [id, 'RX Pending', 'Prescription uploaded', user_id]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Prescription uploaded successfully',
      prescription_id: result.insertId
    });

  } catch (err) {
    await connection.rollback();
    console.error('Upload prescription error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to upload prescription',
      message: err.message
    });
  } finally {
    connection.release();
  }
};
