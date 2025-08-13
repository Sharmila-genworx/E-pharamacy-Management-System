const { pool } = require('../config/db');

// Get dashboard statistics
exports.getStats = async (req, res) => {
  try {
    // Today's sales
    const [todaysSalesResult] = await pool.query(`
      SELECT COALESCE(SUM(total_amount), 0) as todaysSales 
      FROM orders 
      WHERE DATE(created_at) = CURDATE()
    `);

    // New orders today
    const [newOrdersResult] = await pool.query(`
      SELECT COUNT(*) as newOrders 
      FROM orders 
      WHERE DATE(created_at) = CURDATE()
    `);

    // Low stock count
    const [lowStockResult] = await pool.query(`
      SELECT COUNT(*) as lowStockCount 
      FROM medicines 
      WHERE stock <= 20
    `);

    // New customers this month
    const [newCustomersResult] = await pool.query(`
      SELECT COUNT(*) as newCustomers 
      FROM users 
      WHERE MONTH(created_at) = MONTH(CURDATE()) 
      AND YEAR(created_at) = YEAR(CURDATE())
    `);

    // Total revenue
    const [revenueResult] = await pool.query(`
      SELECT COALESCE(SUM(total_amount), 0) as totalRevenue 
      FROM orders 
      WHERE status = 'completed'
    `);

    // Total orders
    const [totalOrdersResult] = await pool.query(`
      SELECT COUNT(*) as totalOrders 
      FROM orders
    `);

    // Active customers (customers who placed orders in last 30 days)
    const [activeCustomersResult] = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as activeCustomers 
      FROM orders 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    res.json({
      todaysSales: todaysSalesResult[0].todaysSales,
      newOrders: newOrdersResult[0].newOrders,
      lowStockCount: lowStockResult[0].lowStockCount,
      newCustomers: newCustomersResult[0].newCustomers,
      totalRevenue: revenueResult[0].totalRevenue,
      totalOrders: totalOrdersResult[0].totalOrders,
      activeCustomers: activeCustomersResult[0].activeCustomers
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

// Get recent orders
exports.getRecentOrders = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const [orders] = await pool.query(`
      SELECT 
        o.order_id,
        u.name as customer_name,
        o.status,
        o.total_amount,
        o.created_at
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json(orders);
  } catch (error) {
    console.error('Recent orders error:', error);
    res.status(500).json({ error: 'Failed to fetch recent orders' });
  }
};

// Get low stock medicines
exports.getLowStockMedicines = async (req, res) => {
  try {
    const { threshold = 20 } = req.query;
    
    const [medicines] = await pool.query(`
      SELECT name, stock, category
      FROM medicines 
      WHERE stock <= ?
      ORDER BY stock ASC
      LIMIT 10
    `, [parseInt(threshold)]);

    res.json(medicines);
  } catch (error) {
    console.error('Low stock medicines error:', error);
    res.status(500).json({ error: 'Failed to fetch low stock medicines' });
  }
};

// Get sales trend (last 7 days)
exports.getSalesTrend = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    
    const [salesData] = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COALESCE(SUM(total_amount), 0) as sales
      FROM orders 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `, [parseInt(days)]);

    // Fill missing dates with 0 sales
    const result = [];
    for (let i = parseInt(days) - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      const found = salesData.find(item => item.date === dateString);
      result.push(found ? found.sales : 0);
    }

    res.json({ data: result });
  } catch (error) {
    console.error('Sales trend error:', error);
    res.status(500).json({ error: 'Failed to fetch sales trend' });
  }
};

// Get customer acquisition (new customers per month for last 6 months)
exports.getCustomerAcquisition = async (req, res) => {
  try {
    const [customerData] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as new_customers
      FROM users 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `);

    res.json(customerData);
  } catch (error) {
    console.error('Customer acquisition error:', error);
    res.status(500).json({ error: 'Failed to fetch customer acquisition data' });
  }
};

// Get order status distribution
exports.getOrderStatusDistribution = async (req, res) => {
  try {
    const [statusData] = await pool.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM orders 
      GROUP BY status
    `);

    res.json(statusData);
  } catch (error) {
    console.error('Order status distribution error:', error);
    res.status(500).json({ error: 'Failed to fetch order status distribution' });
  }
};

// Get sales by category
exports.getSalesByCategory = async (req, res) => {
  try {
    const [categoryData] = await pool.query(`
      SELECT 
        m.category,
        COALESCE(SUM(oi.quantity * oi.price), 0) as total_sales
      FROM medicines m
      LEFT JOIN order_items oi ON m.id = oi.medicine_id
      LEFT JOIN orders o ON oi.order_id = o.order_id
      WHERE o.status = 'completed' OR o.status IS NULL
      GROUP BY m.category
      ORDER BY total_sales DESC
      LIMIT 5
    `);

    res.json(categoryData);
  } catch (error) {
    console.error('Sales by category error:', error);
    res.status(500).json({ error: 'Failed to fetch sales by category' });
  }
};

// Get top selling products
exports.getTopProducts = async (req, res) => {
  try {
    const [productData] = await pool.query(`
      SELECT 
        m.name,
        m.category,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        m.stock
      FROM medicines m
      LEFT JOIN order_items oi ON m.id = oi.medicine_id
      LEFT JOIN orders o ON oi.order_id = o.order_id
      WHERE o.status = 'completed' OR o.status IS NULL
      GROUP BY m.id, m.name, m.category, m.stock
      ORDER BY total_sold DESC
      LIMIT 10
    `);

    res.json(productData);
  } catch (error) {
    console.error('Top products error:', error);
    res.status(500).json({ error: 'Failed to fetch top products' });
  }
};
