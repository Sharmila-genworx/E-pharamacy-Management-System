const { pool } = require('./src/config/db');

async function dropCartTables() {
  try {
    console.log('🗑️  Dropping cart tables...');
    
    // Drop cart_items table first (due to foreign key constraints)
    await pool.query('DROP TABLE IF EXISTS cart_items');
    console.log('✅ cart_items table dropped');
    
    // Drop carts table
    await pool.query('DROP TABLE IF EXISTS carts');
    console.log('✅ carts table dropped');
    
    // Verify tables are dropped
    const [tables] = await pool.query("SHOW TABLES LIKE '%cart%'");
    if (tables.length === 0) {
      console.log('✅ All cart tables successfully removed');
    } else {
      console.log('⚠️  Some cart-related tables still exist:', tables);
    }
    
    console.log('🎉 Cart tables removal completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error dropping cart tables:', error);
    process.exit(1);
  }
}

dropCartTables(); 