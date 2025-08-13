const { pool } = require('./src/config/db');

async function createCartTables() {
  try {
    console.log('🏗️  Creating cart tables...');
    
    // Create carts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carts (
        cart_id VARCHAR(36) PRIMARY KEY,
        user_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ carts table created');
    
    // Create cart_items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        cart_item_id INT AUTO_INCREMENT PRIMARY KEY,
        cart_id VARCHAR(36) NOT NULL,
        medicine_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        price_at_addition DECIMAL(10,2) NOT NULL,
        prescription_id INT NULL,
        substitute_allowed BOOLEAN DEFAULT TRUE,
        expiry_date DATE NULL,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (cart_id) REFERENCES carts(cart_id) ON DELETE CASCADE,
        FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ cart_items table created');
    
    // Create indexes for better performance (MySQL doesn't support IF NOT EXISTS for indexes)
    try {
      await pool.query('CREATE INDEX idx_carts_user_id ON carts(user_id)');
      console.log('✅ Index idx_carts_user_id created');
    } catch (error) {
      console.log('ℹ️  Index idx_carts_user_id already exists');
    }
    
    try {
      await pool.query('CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id)');
      console.log('✅ Index idx_cart_items_cart_id created');
    } catch (error) {
      console.log('ℹ️  Index idx_cart_items_cart_id already exists');
    }
    
    try {
      await pool.query('CREATE INDEX idx_cart_items_medicine_id ON cart_items(medicine_id)');
      console.log('✅ Index idx_cart_items_medicine_id created');
    } catch (error) {
      console.log('ℹ️  Index idx_cart_items_medicine_id already exists');
    }
    
    // Verify tables are created
    const [tables] = await pool.query("SHOW TABLES LIKE '%cart%'");
    console.log('✅ Cart tables created:', tables.map(t => Object.values(t)[0]));
    
    console.log('🎉 Cart tables creation completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating cart tables:', error);
    process.exit(1);
  }
}

createCartTables(); 