const { pool } = require('../config/db');

// Initialize landing page with all data
exports.initializeLandingPage = async (req, res) => {
  try {
    const userId = req.user?.id;

    // Get all required data in parallel
    const [
      products,
      categories,
      stats,
      featured,
      newArrivals,
      bestsellers,
      specialOffers,
      essentials
    ] = await Promise.all([
      getProducts(),
      getCategories(),
      getLandingStats(),
      getFeaturedProducts(),
      getNewArrivals(),
      getBestsellers(),
      getSpecialOffers(),
      getMedicalEssentials()
    ]);

    // Get recommendations if user is logged in
    let recommendations = [];
    if (userId) {
      recommendations = await getRecommendations(userId);
    }

    res.json({
      success: true,
      products,
      categories,
      stats,
      featured,
      newArrivals,
      bestsellers,
      specialOffers,
      essentials,
      recommendations
    });
  } catch (error) {
    console.error('Error initializing landing page:', error);
    res.status(500).json({ success: false, message: 'Failed to load landing page data' });
  }
};

// Get landing page statistics
exports.getLandingStats = async (req, res) => {
  try {
    const stats = await getLandingStats();
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Error getting landing stats:', error);
    res.status(500).json({ success: false, message: 'Failed to load statistics' });
  }
};

// Get categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await getCategories();
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({ success: false, message: 'Failed to load categories' });
  }
};

// Get featured products
exports.getFeaturedProducts = async (req, res) => {
  try {
    const products = await getFeaturedProducts();
    res.json({ success: true, products });
  } catch (error) {
    console.error('Error getting featured products:', error);
    res.status(500).json({ success: false, message: 'Failed to load featured products' });
  }
};

// Get new arrivals
exports.getNewArrivals = async (req, res) => {
  try {
    const products = await getNewArrivals();
    res.json({ success: true, products });
  } catch (error) {
    console.error('Error getting new arrivals:', error);
    res.status(500).json({ success: false, message: 'Failed to load new arrivals' });
  }
};

// Get bestsellers
exports.getBestsellers = async (req, res) => {
  try {
    const products = await getBestsellers();
    res.json({ success: true, products });
  } catch (error) {
    console.error('Error getting bestsellers:', error);
    res.status(500).json({ success: false, message: 'Failed to load bestsellers' });
  }
};

// Get special offers
exports.getSpecialOffers = async (req, res) => {
  try {
    const products = await getSpecialOffers();
    res.json({ success: true, products });
  } catch (error) {
    console.error('Error getting special offers:', error);
    res.status(500).json({ success: false, message: 'Failed to load special offers' });
  }
};

// Get medical essentials
exports.getMedicalEssentials = async (req, res) => {
  try {
    const products = await getMedicalEssentials();
    res.json({ success: true, products });
  } catch (error) {
    console.error('Error getting medical essentials:', error);
    res.status(500).json({ success: false, message: 'Failed to load medical essentials' });
  }
};

// Search products
exports.searchProducts = async (req, res) => {
  try {
    const { q: query, category } = req.query;
    const results = await searchProducts(query, category);
    res.json({ success: true, ...results });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ success: false, message: 'Failed to search products' });
  }
};

// Get product recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { user_id } = req.query;
    const recommendations = await getRecommendations(user_id);
    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ success: false, message: 'Failed to load recommendations' });
  }
};

// Track user interaction
exports.trackInteraction = async (req, res) => {
  try {
    const { type, product_id, category_id, search_query, page } = req.body;
    const userId = req.user?.id;

    // Insert interaction into database
    const [result] = await pool.execute(
      `INSERT INTO user_interactions (user_id, interaction_type, product_id, category_id, search_query, page, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [userId || null, type, product_id || null, category_id || null, search_query || null, page]
    );

    res.json({ success: true, message: 'Interaction tracked successfully' });
  } catch (error) {
    console.error('Error tracking interaction:', error);
    res.status(500).json({ success: false, message: 'Failed to track interaction' });
  }
};

// Helper functions
async function getProducts() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE status = "active" ORDER BY created_at DESC LIMIT 50'
  );
  return rows;
}

async function getCategories() {
  const [rows] = await pool.execute(
    `SELECT c.*, COUNT(m.id) as product_count 
     FROM categories c 
     LEFT JOIN medicines m ON c.id = m.category_id AND m.status = 'active'
     GROUP BY c.id 
     ORDER BY c.name`
  );
  return rows;
}

async function getLandingStats() {
  const [rows] = await pool.execute(
    `SELECT 
       (SELECT COUNT(*) FROM medicines WHERE status = 'active') as total_products,
       (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
       (SELECT COUNT(*) FROM orders WHERE status IN ('Delivered', 'Cancelled')) as total_orders,
       ROUND(
         (SELECT COUNT(*) FROM orders WHERE status = 'Delivered') * 100.0 /
         NULLIF((SELECT COUNT(*) FROM orders WHERE status IN ('Delivered', 'Cancelled')), 0), 1
       ) as delivery_success_rate`
  );
  return rows[0] || { total_products: 0, total_customers: 0, total_orders: 0, delivery_success_rate: 0 };
}

async function getFeaturedProducts() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE is_featured = TRUE AND status = "active" ORDER BY created_at DESC LIMIT 8'
  );
  return rows;
}

async function getNewArrivals() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE is_new_arrival = TRUE AND status = "active" ORDER BY created_at DESC LIMIT 8'
  );
  return rows;
}

async function getBestsellers() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE is_bestseller = TRUE AND status = "active" ORDER BY rating DESC LIMIT 8'
  );
  return rows;
}

async function getSpecialOffers() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE discount > 10 AND status = "active" ORDER BY discount DESC LIMIT 8'
  );
  return rows;
}

async function getMedicalEssentials() {
  const [rows] = await pool.execute(
    'SELECT * FROM medicines WHERE is_essential = TRUE AND status = "active" ORDER BY rating DESC LIMIT 8'
  );
  return rows;
}

async function searchProducts(query, category = null) {
  let sql = `
    SELECT m.*, c.name as category_name 
    FROM medicines m 
    LEFT JOIN categories c ON m.category_id = c.id 
    WHERE m.status = 'active' AND (
      m.name LIKE ? OR m.description LIKE ? OR c.name LIKE ?
    )
  `;
  const params = [`%${query}%`, `%${query}%`, `%${query}%`];

  if (category) {
    sql += ' AND m.category_id = ?';
    params.push(category);
  }

  sql += ' ORDER BY m.rating DESC LIMIT 20';

  const [products] = await pool.execute(sql, params);
  const [categories] = await pool.execute('SELECT * FROM categories ORDER BY name');

  return {
    products,
    categories,
    total_results: products.length,
    search_query: query
  };
}

async function getRecommendations(userId) {
  if (!userId) return [];

  // Get user's order history to recommend similar products
  const [orderHistory] = await pool.execute(
    `SELECT DISTINCT m.category_id 
     FROM order_items oi 
     JOIN medicines m ON oi.medicine_id = m.id 
     JOIN orders o ON oi.order_id = o.id 
     WHERE o.user_id = ? AND o.status = 'Delivered'
     ORDER BY o.date_created DESC 
     LIMIT 3`,
    [userId]
  );

  if (orderHistory.length === 0) {
    // If no order history, return popular products
    const [rows] = await pool.execute(
      'SELECT * FROM medicines WHERE status = "active" ORDER BY rating DESC, reviews DESC LIMIT 8'
    );
    return rows;
  }

  const categoryIds = orderHistory.map(row => row.category_id).filter(Boolean);
  
  if (categoryIds.length === 0) {
    const [rows] = await pool.execute(
      'SELECT * FROM medicines WHERE status = "active" ORDER BY rating DESC LIMIT 8'
    );
    return rows;
  }

  const [rows] = await pool.execute(
    `SELECT * FROM medicines 
     WHERE category_id IN (${categoryIds.map(() => '?').join(',')}) 
     AND status = 'active' 
     ORDER BY rating DESC 
     LIMIT 8`,
    categoryIds
  );

  return rows;
} 