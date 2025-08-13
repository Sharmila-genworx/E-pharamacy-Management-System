const { pool } = require('../config/db');

// Sales Reports
exports.getSalesSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
      dateFilter = 'WHERE o.created_at BETWEEN ? AND ?';
      params = [startDate, endDate];
    }

    const [salesData] = await pool.query(`
      SELECT 
        COUNT(o.order_id) as total_orders,
        COALESCE(SUM(o.total_amount), 0) as total_revenue,
        COALESCE(AVG(o.total_amount), 0) as average_order_value,
        COUNT(DISTINCT o.user_id) as unique_customers
      FROM orders o
      ${dateFilter}
    `, params);

    const [topProducts] = await pool.query(`
      SELECT 
        m.name,
        SUM(oi.quantity) as total_sold,
        SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      JOIN orders o ON oi.order_id = o.order_id
      ${dateFilter.replace('o.created_at', 'o.created_at')}
      GROUP BY m.id, m.name
      ORDER BY total_sold DESC
      LIMIT 10
    `, params);

    res.json({
      summary: salesData[0],
      topProducts: topProducts
    });
  } catch (error) {
    console.error('Sales summary error:', error);
    res.status(500).json({ error: 'Failed to fetch sales summary' });
  }
};

exports.getSalesByPeriod = async (req, res) => {
  try {
    const { period = 'daily', startDate, endDate } = req.query;
    
    let groupBy, dateFormat;
    switch (period) {
      case 'hourly':
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m-%d %H:00")';
        dateFormat = '%Y-%m-%d %H:00';
        break;
      case 'daily':
        groupBy = 'DATE(created_at)';
        dateFormat = '%Y-%m-%d';
        break;
      case 'weekly':
        groupBy = 'YEARWEEK(created_at)';
        dateFormat = '%x-W%v';
        break;
      case 'monthly':
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        dateFormat = '%Y-%m';
        break;
      default:
        groupBy = 'DATE(created_at)';
        dateFormat = '%Y-%m-%d';
    }

    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
      dateFilter = 'WHERE created_at BETWEEN ? AND ?';
      params = [startDate, endDate];
    }

    const [salesData] = await pool.query(`
      SELECT 
        ${groupBy} as period,
        COUNT(order_id) as orders_count,
        COALESCE(SUM(total_amount), 0) as revenue
      FROM orders
      ${dateFilter}
      GROUP BY ${groupBy}
      ORDER BY period
    `, params);

    res.json(salesData);
  } catch (error) {
    console.error('Sales by period error:', error);
    res.status(500).json({ error: 'Failed to fetch sales by period' });
  }
};

exports.getSalesByCategory = async (req, res) => {
  try {
    const [categoryData] = await pool.query(`
      SELECT 
        m.category,
        COUNT(oi.order_item_id) as items_sold,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.quantity * oi.price) as total_revenue
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      JOIN orders o ON oi.order_id = o.order_id
      WHERE o.status = 'completed'
      GROUP BY m.category
      ORDER BY total_revenue DESC
    `);

    res.json(categoryData);
  } catch (error) {
    console.error('Sales by category error:', error);
    res.status(500).json({ error: 'Failed to fetch sales by category' });
  }
};

// Customer Reports
exports.getCustomerAnalytics = async (req, res) => {
  try {
    const [customerStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_customers,
        COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_customers_30d,
        COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as new_customers_7d
      FROM users
      WHERE role != 'admin'
    `);

    const [activeCustomers] = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as active_customers
      FROM orders 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    const [customerSegments] = await pool.query(`
      SELECT 
        CASE 
          WHEN order_count >= 10 THEN 'Loyal'
          WHEN order_count >= 5 THEN 'Regular'
          WHEN order_count >= 2 THEN 'Occasional'
          ELSE 'One-time'
        END as segment,
        COUNT(*) as customer_count
      FROM (
        SELECT user_id, COUNT(*) as order_count
        FROM orders
        GROUP BY user_id
      ) customer_orders
      GROUP BY segment
    `);

    res.json({
      stats: customerStats[0],
      activeCustomers: activeCustomers[0].active_customers,
      segments: customerSegments
    });
  } catch (error) {
    console.error('Customer analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch customer analytics' });
  }
};

exports.getCustomerGrowth = async (req, res) => {
  try {
    const [growthData] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as new_customers,
        SUM(COUNT(*)) OVER (ORDER BY DATE_FORMAT(created_at, '%Y-%m')) as cumulative_customers
      FROM users
      WHERE role != 'admin' 
        AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    res.json(growthData);
  } catch (error) {
    console.error('Customer growth error:', error);
    res.status(500).json({ error: 'Failed to fetch customer growth' });
  }
};

exports.getTopCustomers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const [topCustomers] = await pool.query(`
      SELECT 
        u.name,
        u.email,
        COUNT(o.order_id) as total_orders,
        COALESCE(SUM(o.total_amount), 0) as total_spent,
        MAX(o.created_at) as last_order_date
      FROM users u
      JOIN orders o ON u.id = o.user_id
      WHERE u.role != 'admin'
      GROUP BY u.id, u.name, u.email
      ORDER BY total_spent DESC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json(topCustomers);
  } catch (error) {
    console.error('Top customers error:', error);
    res.status(500).json({ error: 'Failed to fetch top customers' });
  }
};

// Product Reports
exports.getProductPerformance = async (req, res) => {
  try {
    const [productData] = await pool.query(`
      SELECT 
        m.id,
        m.name,
        m.category,
        m.price,
        m.stock,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        COALESCE(SUM(oi.quantity * oi.price), 0) as total_revenue,
        COUNT(DISTINCT o.user_id) as unique_buyers
      FROM medicines m
      LEFT JOIN order_items oi ON m.id = oi.medicine_id
      LEFT JOIN orders o ON oi.order_id = o.order_id AND o.status = 'completed'
      GROUP BY m.id, m.name, m.category, m.price, m.stock
      ORDER BY total_sold DESC
    `);

    res.json(productData);
  } catch (error) {
    console.error('Product performance error:', error);
    res.status(500).json({ error: 'Failed to fetch product performance' });
  }
};

exports.getInventoryStatus = async (req, res) => {
  try {
    const [inventoryData] = await pool.query(`
      SELECT 
        category,
        COUNT(*) as total_products,
        SUM(stock) as total_stock,
        AVG(stock) as avg_stock,
        COUNT(CASE WHEN stock <= 20 THEN 1 END) as low_stock_count,
        COUNT(CASE WHEN stock = 0 THEN 1 END) as out_of_stock_count
      FROM medicines
      GROUP BY category
      ORDER BY category
    `);

    const [overallStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_products,
        SUM(stock) as total_stock_value,
        COUNT(CASE WHEN stock <= 20 THEN 1 END) as low_stock_products,
        COUNT(CASE WHEN stock = 0 THEN 1 END) as out_of_stock_products
      FROM medicines
    `);

    res.json({
      byCategory: inventoryData,
      overall: overallStats[0]
    });
  } catch (error) {
    console.error('Inventory status error:', error);
    res.status(500).json({ error: 'Failed to fetch inventory status' });
  }
};

exports.getLowStockAlert = async (req, res) => {
  try {
    const { threshold = 20 } = req.query;
    
    const [lowStockItems] = await pool.query(`
      SELECT 
        id,
        name,
        category,
        stock,
        price,
        CASE 
          WHEN stock = 0 THEN 'Out of Stock'
          WHEN stock <= 5 THEN 'Critical'
          WHEN stock <= 10 THEN 'Very Low'
          ELSE 'Low'
        END as alert_level
      FROM medicines
      WHERE stock <= ?
      ORDER BY stock ASC, name
    `, [parseInt(threshold)]);

    res.json(lowStockItems);
  } catch (error) {
    console.error('Low stock alert error:', error);
    res.status(500).json({ error: 'Failed to fetch low stock alert' });
  }
};

// Order Reports
exports.getOrderAnalytics = async (req, res) => {
  try {
    const [orderStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_orders,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN status = 'processing' THEN 1 END) as processing_orders,
        COUNT(CASE WHEN status = 'shipped' THEN 1 END) as shipped_orders,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders,
        COALESCE(AVG(total_amount), 0) as avg_order_value,
        COALESCE(SUM(total_amount), 0) as total_revenue
      FROM orders
    `);

    const [statusDistribution] = await pool.query(`
      SELECT 
        status,
        COUNT(*) as count,
        ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM orders)), 2) as percentage
      FROM orders
      GROUP BY status
    `);

    res.json({
      stats: orderStats[0],
      statusDistribution: statusDistribution
    });
  } catch (error) {
    console.error('Order analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch order analytics' });
  }
};

exports.getOrderTrends = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    
    let groupBy;
    switch (period) {
      case 'hourly':
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m-%d %H:00")';
        break;
      case 'daily':
        groupBy = 'DATE(created_at)';
        break;
      case 'weekly':
        groupBy = 'YEARWEEK(created_at)';
        break;
      case 'monthly':
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        break;
      default:
        groupBy = 'DATE(created_at)';
    }

    const [trendData] = await pool.query(`
      SELECT 
        ${groupBy} as period,
        COUNT(*) as order_count,
        COALESCE(SUM(total_amount), 0) as revenue,
        COALESCE(AVG(total_amount), 0) as avg_order_value
      FROM orders
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY ${groupBy}
      ORDER BY period
    `);

    res.json(trendData);
  } catch (error) {
    console.error('Order trends error:', error);
    res.status(500).json({ error: 'Failed to fetch order trends' });
  }
};

exports.getDeliveryPerformance = async (req, res) => {
  try {
    const [deliveryStats] = await pool.query(`
      SELECT 
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders,
        COUNT(CASE WHEN status IN ('pending', 'processing', 'shipped') THEN 1 END) as in_transit_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders,
        ROUND(
          COUNT(CASE WHEN status = 'delivered' THEN 1 END) * 100.0 / 
          COUNT(CASE WHEN status != 'cancelled' THEN 1 END), 2
        ) as delivery_success_rate
      FROM orders
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    res.json(deliveryStats[0]);
  } catch (error) {
    console.error('Delivery performance error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery performance' });
  }
};

// Financial Reports
exports.getRevenueAnalysis = async (req, res) => {
  try {
    const [revenueData] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COALESCE(SUM(total_amount), 0) as revenue,
        COUNT(*) as order_count,
        COALESCE(AVG(total_amount), 0) as avg_order_value
      FROM orders
      WHERE status = 'completed' 
        AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    const [totalStats] = await pool.query(`
      SELECT 
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COUNT(*) as total_orders,
        COALESCE(AVG(total_amount), 0) as overall_avg_order_value
      FROM orders
      WHERE status = 'completed'
    `);

    res.json({
      monthly: revenueData,
      totals: totalStats[0]
    });
  } catch (error) {
    console.error('Revenue analysis error:', error);
    res.status(500).json({ error: 'Failed to fetch revenue analysis' });
  }
};

exports.getProfitMargins = async (req, res) => {
  try {
    // Note: This assumes you have cost_price field in medicines table
    const [profitData] = await pool.query(`
      SELECT 
        m.category,
        SUM(oi.quantity * oi.price) as total_revenue,
        SUM(oi.quantity * COALESCE(m.cost_price, m.price * 0.6)) as total_cost,
        SUM(oi.quantity * oi.price) - SUM(oi.quantity * COALESCE(m.cost_price, m.price * 0.6)) as profit,
        ROUND(
          ((SUM(oi.quantity * oi.price) - SUM(oi.quantity * COALESCE(m.cost_price, m.price * 0.6))) / 
           SUM(oi.quantity * oi.price)) * 100, 2
        ) as profit_margin_percentage
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      JOIN orders o ON oi.order_id = o.order_id
      WHERE o.status = 'completed'
      GROUP BY m.category
      ORDER BY profit DESC
    `);

    res.json(profitData);
  } catch (error) {
    console.error('Profit margins error:', error);
    res.status(500).json({ error: 'Failed to fetch profit margins' });
  }
};

exports.getPaymentMethods = async (req, res) => {
  try {
    // Note: This assumes you have payment_method field in orders table
    const [paymentData] = await pool.query(`
      SELECT 
        COALESCE(payment_method, 'Cash on Delivery') as payment_method,
        COUNT(*) as transaction_count,
        COALESCE(SUM(total_amount), 0) as total_amount,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM orders), 2) as percentage
      FROM orders
      WHERE status != 'cancelled'
      GROUP BY payment_method
      ORDER BY transaction_count DESC
    `);

    res.json(paymentData);
  } catch (error) {
    console.error('Payment methods error:', error);
    res.status(500).json({ error: 'Failed to fetch payment methods' });
  }
};

// Export functionality (basic implementation)
exports.exportReport = async (req, res) => {
  try {
    const { type } = req.params;
    const { format = 'json' } = req.query;

    let data = [];
    
    switch (type) {
      case 'sales':
        const [salesData] = await pool.query(`
          SELECT o.order_id, u.name as customer, o.total_amount, o.status, o.created_at
          FROM orders o
          LEFT JOIN users u ON o.user_id = u.id
          ORDER BY o.created_at DESC
        `);
        data = salesData;
        break;
        
      case 'products':
        const [productData] = await pool.query(`
          SELECT m.name, m.category, m.price, m.stock,
                 COALESCE(SUM(oi.quantity), 0) as total_sold
          FROM medicines m
          LEFT JOIN order_items oi ON m.id = oi.medicine_id
          GROUP BY m.id, m.name, m.category, m.price, m.stock
        `);
        data = productData;
        break;
        
      case 'customers':
        const [customerData] = await pool.query(`
          SELECT u.name, u.email, u.created_at,
                 COUNT(o.order_id) as total_orders,
                 COALESCE(SUM(o.total_amount), 0) as total_spent
          FROM users u
          LEFT JOIN orders o ON u.id = o.user_id
          WHERE u.role != 'admin'
          GROUP BY u.id, u.name, u.email, u.created_at
        `);
        data = customerData;
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    if (format === 'csv') {
      // Convert to CSV format
      if (data.length === 0) {
        return res.status(404).json({ error: 'No data found' });
      }
      
      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(row => Object.values(row).join(',')).join('\n');
      const csv = headers + '\n' + rows;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_report.csv`);
      res.send(csv);
    } else {
      res.json(data);
    }
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
};
