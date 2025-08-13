const { pool } = require('../config/db');

// Session-based cart (stored in memory/session)
exports.addToSessionCart = async (req, res) => {
  try {
    console.log('=== ADD TO SESSION CART ===');
    console.log('Request body:', req.body);
    console.log('Session:', req.session);

    const { medicine_id, quantity = 1 } = req.body;
    
    if (!medicine_id) {
      return res.status(400).json({ error: 'Medicine ID is required' });
    }

    // Verify medicine exists and get its details
    const [medicineRows] = await pool.query(
      'SELECT id, name, price, stock, image_url FROM medicines WHERE id = ?', 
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

    // Initialize session cart if it doesn't exist
    if (!req.session.cart) {
      req.session.cart = [];
    }

    // Check if item already exists in session cart
    const existingItemIndex = req.session.cart.findIndex(item => item.medicine_id === medicine_id);

    if (existingItemIndex !== -1) {
      // Update existing item quantity
      req.session.cart[existingItemIndex].quantity += quantity;
      req.session.cart[existingItemIndex].total_price = req.session.cart[existingItemIndex].quantity * medicine.price;
    } else {
      // Add new item to session cart
      req.session.cart.push({
        medicine_id,
        name: medicine.name,
        price: medicine.price,
        quantity,
        total_price: medicine.price * quantity,
        image_url: medicine.image_url,
        added_at: new Date()
      });
    }

    // Calculate cart totals
    const subtotal = req.session.cart.reduce((sum, item) => sum + item.total_price, 0);
    const itemCount = req.session.cart.reduce((sum, item) => sum + item.quantity, 0);

    console.log('Session cart updated:', req.session.cart);
    
    res.json({ 
      message: 'Item added to session cart',
      cart: req.session.cart,
      subtotal,
      itemCount
    });

  } catch (err) {
    console.error('Add to session cart error:', err);
    res.status(500).json({ error: 'Failed to add item to session cart' });
  }
};

// View session cart
exports.viewSessionCart = async (req, res) => {
  try {
    console.log('=== VIEW SESSION CART ===');
    console.log('Session:', req.session);

    if (!req.session.cart || req.session.cart.length === 0) {
      return res.json({ 
        items: [], 
        subtotal: 0, 
        itemCount: 0 
      });
    }

    // Calculate totals
    const subtotal = req.session.cart.reduce((sum, item) => sum + item.total_price, 0);
    const itemCount = req.session.cart.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      items: req.session.cart,
      subtotal,
      itemCount
    });

  } catch (err) {
    console.error('View session cart error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update session cart item
exports.updateSessionCartItem = async (req, res) => {
  try {
    console.log('=== UPDATE SESSION CART ITEM ===');
    console.log('Medicine ID:', req.params.medicineId);
    console.log('Request body:', req.body);

    const { quantity } = req.body;
    const medicineId = parseInt(req.params.medicineId);

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    if (!req.session.cart) {
      return res.status(404).json({ error: 'Session cart not found' });
    }

    const itemIndex = req.session.cart.findIndex(item => item.medicine_id === medicineId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in session cart' });
    }

    // Check stock availability
    const [medicineRows] = await pool.query(
      'SELECT stock FROM medicines WHERE id = ?', 
      [medicineId]
    );
    
    if (medicineRows.length === 0) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    if (medicineRows[0].stock < quantity) {
      return res.status(400).json({ 
        error: `Insufficient stock. Available: ${medicineRows[0].stock}, Requested: ${quantity}` 
      });
    }

    // Update quantity and recalculate price
    req.session.cart[itemIndex].quantity = quantity;
    req.session.cart[itemIndex].total_price = quantity * req.session.cart[itemIndex].price;

    console.log('Session cart item updated');
    res.json({ 
      message: 'Item quantity updated',
      item: req.session.cart[itemIndex]
    });

  } catch (err) {
    console.error('Update session cart item error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Remove item from session cart
exports.removeSessionCartItem = async (req, res) => {
  try {
    console.log('=== REMOVE SESSION CART ITEM ===');
    console.log('Medicine ID:', req.params.medicineId);

    const medicineId = parseInt(req.params.medicineId);

    if (!req.session.cart) {
      return res.status(404).json({ error: 'Session cart not found' });
    }

    const itemIndex = req.session.cart.findIndex(item => item.medicine_id === medicineId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in session cart' });
    }

    // Remove item from session cart
    req.session.cart.splice(itemIndex, 1);

    console.log('Item removed from session cart');
    res.json({ message: 'Item removed from session cart' });

  } catch (err) {
    console.error('Remove session cart item error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Clear session cart
exports.clearSessionCart = async (req, res) => {
  try {
    console.log('=== CLEAR SESSION CART ===');

    req.session.cart = [];

    console.log('Session cart cleared');
    res.json({ message: 'Session cart cleared' });

  } catch (err) {
    console.error('Clear session cart error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Convert session cart to order
exports.convertSessionCartToOrder = async (req, res) => {
  try {
    console.log('=== CONVERT SESSION CART TO ORDER ===');
    console.log('User:', req.user);

    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User must be authenticated' });
    }

    if (!req.session.cart || req.session.cart.length === 0) {
      return res.status(400).json({ error: 'Session cart is empty' });
    }

    const { notes } = req.body;
    const total_amount = req.session.cart.reduce((sum, item) => sum + item.total_price, 0);

    // Create order
    const [orderResult] = await pool.query(
      'INSERT INTO orders (user_id, total_amount, status, payment_status, notes, date_created) VALUES (?, ?, ?, ?, ?, NOW())',
      [req.user.id, total_amount, 'Pending', 'pending', notes || null]
    );
    const orderId = orderResult.insertId;

    // Add order items
    for (const cartItem of req.session.cart) {
      await pool.query(
        'INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, cartItem.medicine_id, cartItem.quantity, cartItem.price]
      );

      // Update medicine stock
      await pool.query(
        'UPDATE medicines SET stock = stock - ? WHERE id = ?',
        [cartItem.quantity, cartItem.medicine_id]
      );
    }

    // Create payment record
    await pool.query(
      'INSERT INTO payments (order_id, amount, status, created_at) VALUES (?, ?, ?, NOW())',
      [orderId, total_amount, 'pending']
    );

    // Clear session cart
    req.session.cart = [];

    console.log('Session cart converted to order. Order ID:', orderId);
    
    res.json({ 
      message: 'Session cart converted to order successfully',
      orderId,
      total_amount
    });

  } catch (err) {
    console.error('Convert session cart to order error:', err);
    res.status(500).json({ error: 'Failed to convert session cart to order' });
  }
}; 