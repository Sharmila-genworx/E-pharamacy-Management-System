const { pool } = require('../config/db');

// Process payment and create order
exports.processPayment = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    console.log('=== PROCESS PAYMENT ===');
    console.log('Request body:', req.body);

    const {
      // Customer details
      fullName,
      email,
      phone,
      street,
      city,
      state,
      zip,
      country,
      
      // Payment details
      paymentMethod,
      upiId,
      cardNumber,
      cardName,
      cardExpiry,
      cardCvv,
      netBankingBank,
      walletProvider,
      
      // Order details
      cartItems,
      totalAmount,
      orderNotes,
      user_id = null // Optional, for logged-in users
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !phone || !street || !city || !state || !zip || !country) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required customer information' 
      });
    }

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'No cart items found' 
      });
    }

    if (!totalAmount || totalAmount <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid total amount' 
      });
    }

    await connection.beginTransaction();

    // 1. Create or get user (for guest checkout)
    let userId = user_id;
    if (!userId) {
      // Create guest user with a temporary password hash
      const guestPasswordHash = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      const [userResult] = await connection.query(
        'INSERT INTO users (name, email, phone, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [fullName, email, phone, 'customer', guestPasswordHash, new Date()]
      );
      userId = userResult.insertId;
    }

    // 2. Create address
    const [addressResult] = await connection.query(
      'INSERT INTO addresses (user_id, street, city, state, zip_code, country) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, street, city, state, zip, country]
    );
    const addressId = addressResult.insertId;

    // 3. Create order
    const [orderResult] = await connection.query(
      'INSERT INTO orders (user_id, total_amount, status, payment_status, notes, date_created, created_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
      [userId, totalAmount, 'Pending', 'pending', orderNotes || null]
    );
    const orderId = orderResult.insertId;

    // 4. Create order items
    for (const item of cartItems) {
      await connection.query(
        'INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.medicine_id, item.quantity, item.price]
      );

      // Update medicine stock
      await connection.query(
        'UPDATE medicines SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.medicine_id]
      );
    }

    // 5. Create payment record
    const [paymentResult] = await connection.query(
      'INSERT INTO payments (order_id, user_id, amount, payment_method, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [orderId, userId, totalAmount, paymentMethod, 'pending']
    );

    // 6. Create order status history
    await connection.query(
      'INSERT INTO order_status_history (order_id, status, created_at) VALUES (?, ?, NOW())',
      [orderId, 'Pending']
    );

    // 7. Store payment details (if provided)
    if (paymentMethod !== 'COD') {
      await connection.query(
        'INSERT INTO payment_details (payment_id, payment_method, upi_id, card_number, card_name, card_expiry, card_cvv, net_banking_bank, wallet_provider, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
        [
          paymentResult.insertId,
          paymentMethod,
          upiId || null,
          cardNumber ? cardNumber.slice(-4) : null, // Store only last 4 digits
          cardName || null,
          cardExpiry || null,
          cardCvv ? '***' : null, // Don't store actual CVV
          netBankingBank || null,
          walletProvider || null
        ]
      );
    }

    await connection.commit();

    // Get complete order details
    const [orderDetails] = await connection.query(`
      SELECT 
        o.order_id,
        o.total_amount,
        o.status,
        o.payment_status,
        o.notes,
        o.date_created,
        u.name as customer_name,
        u.email as customer_email,
        u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.order_id = ?
    `, [orderId]);

    const [orderItems] = await connection.query(`
      SELECT 
        oi.medicine_id,
        oi.quantity,
        oi.price,
        m.name as medicine_name,
        m.image_url
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      WHERE oi.order_id = ?
    `, [orderId]);

    const orderData = {
      order: orderDetails[0],
      items: orderItems,
      payment: {
        payment_id: paymentResult.insertId,
        payment_method: paymentMethod,
        amount: totalAmount,
        status: 'pending'
      }
    };

    console.log('Payment processed successfully. Order ID:', orderId);
    
    res.status(201).json({
      success: true,
      message: 'Payment processed and order created successfully',
      order_id: orderId,
      data: orderData
    });

  } catch (err) {
    await connection.rollback();
    console.error('Payment processing error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Payment processing failed', 
      message: err.message 
    });
  } finally {
    connection.release();
  }
};

// Get payment details by order ID
exports.getPaymentDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const [paymentDetails] = await pool.query(`
      SELECT 
        p.payment_id,
        p.amount,
        p.payment_method,
        p.status,
        p.created_at,
        pd.upi_id,
        pd.card_number,
        pd.card_name,
        pd.card_expiry,
        pd.net_banking_bank,
        pd.wallet_provider
      FROM payments p
      LEFT JOIN payment_details pd ON p.payment_id = pd.payment_id
      WHERE p.order_id = ?
    `, [orderId]);

    if (paymentDetails.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Payment details not found' 
      });
    }

    res.json({
      success: true,
      data: paymentDetails[0]
    });

  } catch (err) {
    console.error('Get payment details error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get payment details', 
      message: err.message 
    });
  }
};

// Update payment status
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, transaction_id } = req.body;

    if (!status || !['pending', 'completed', 'failed', 'refunded'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid payment status' 
      });
    }

    await pool.query(
      'UPDATE payments SET status = ?, transaction_id = ? WHERE order_id = ?',
      [status, transaction_id || null, orderId]
    );

    // Update order status based on payment status
    let orderStatus = 'Pending';
    if (status === 'completed') {
      orderStatus = 'Confirmed';
    } else if (status === 'failed') {
      orderStatus = 'Cancelled';
    }

    await pool.query(
      'UPDATE orders SET payment_status = ?, status = ? WHERE order_id = ?',
      [status, orderStatus, orderId]
    );

    // Add to order status history
    await pool.query(
      'INSERT INTO order_status_history (order_id, status, created_at) VALUES (?, ?, NOW())',
      [orderId, orderStatus]
    );

    res.json({
      success: true,
      message: 'Payment status updated successfully'
    });

  } catch (err) {
    console.error('Update payment status error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update payment status', 
      message: err.message 
    });
  }
}; 