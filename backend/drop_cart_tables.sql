-- Drop cart_items table first (due to foreign key constraints)
DROP TABLE IF EXISTS cart_items;

-- Drop carts table
DROP TABLE IF EXISTS carts;

-- Verify tables are dropped
SHOW TABLES LIKE '%cart%'; 