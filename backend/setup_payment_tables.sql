-- Setup payment tables for the e-pharmacy system

USE pharamacy;

-- Create payment_details table
CREATE TABLE IF NOT EXISTS payment_details (
  id INT PRIMARY KEY AUTO_INCREMENT,
  payment_id INT NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  upi_id VARCHAR(100),
  card_number VARCHAR(20), -- Store only last 4 digits
  card_name VARCHAR(100),
  card_expiry VARCHAR(10),
  card_cvv VARCHAR(10), -- Store masked value
  net_banking_bank VARCHAR(100),
  wallet_provider VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (payment_id) REFERENCES payments(payment_id) ON DELETE CASCADE
);

-- Update payments table to add missing columns if they don't exist
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'COD';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_payment_details_payment_id ON payment_details(payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- Insert sample payment methods
INSERT IGNORE INTO payment_details (payment_id, payment_method, created_at) VALUES 
(1, 'COD', NOW()),
(2, 'Card', NOW()),
(3, 'UPI', NOW());

-- Update existing payments to have payment_method
UPDATE payments SET payment_method = 'COD' WHERE payment_method IS NULL;

-- Create order_status_history table if it doesn't exist
CREATE TABLE IF NOT EXISTS order_status_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  status VARCHAR(50) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Add index for order status history
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON order_status_history(order_id);

-- Insert initial status history for existing orders
INSERT IGNORE INTO order_status_history (order_id, status, created_at)
SELECT order_id, status, date_created FROM orders WHERE order_id NOT IN (
  SELECT DISTINCT order_id FROM order_status_history
);

-- Update addresses table to add missing columns if they don't exist
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS is_default BOOLEAN DEFAULT FALSE;
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Update orders table to add shipping_address_id if it doesn't exist
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address_id INT;
ALTER TABLE orders ADD FOREIGN KEY IF NOT EXISTS (shipping_address_id) REFERENCES addresses(id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_date_created ON orders(date_created);

-- Show table structure
DESCRIBE payment_details;
DESCRIBE payments;
DESCRIBE order_status_history;
DESCRIBE addresses;
DESCRIBE orders; 