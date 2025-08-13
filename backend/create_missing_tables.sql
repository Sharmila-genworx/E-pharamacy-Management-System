-- Create missing tables for payment system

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

-- Create order_status_history table
CREATE TABLE IF NOT EXISTS order_status_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  status VARCHAR(50) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Add indexes for better performance
CREATE INDEX idx_payment_details_payment_id ON payment_details(payment_id);
CREATE INDEX idx_order_status_history_order_id ON order_status_history(order_id);

-- Show created tables
SHOW TABLES LIKE '%payment%';
SHOW TABLES LIKE '%order%'; 