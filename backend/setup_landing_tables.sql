-- Setup Landing Page Database Tables
-- This script adds necessary tables and columns for landing page functionality

USE pharamacy;

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(100) DEFAULT 'fas fa-pills',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create user_interactions table for analytics
CREATE TABLE IF NOT EXISTS user_interactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  interaction_type ENUM('view', 'click', 'search', 'add_to_cart') NOT NULL,
  product_id INT,
  category_id INT,
  search_query VARCHAR(255),
  page VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (product_id) REFERENCES medicines(id) ON DELETE SET NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Add new columns to medicines table for landing page features
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_bestseller BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_essential BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS discount DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS original_price DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS category_id INT,
ADD COLUMN IF NOT EXISTS rating DECIMAL(3,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS reviews INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS manufacturer VARCHAR(100),
ADD COLUMN IF NOT EXISTS form VARCHAR(50),
ADD COLUMN IF NOT EXISTS expiry_date DATE,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Add foreign key for category_id
ALTER TABLE medicines 
ADD CONSTRAINT fk_medicines_category 
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Insert default categories
INSERT IGNORE INTO categories (id, name, icon, description) VALUES
(1, 'Pain Relief', 'fas fa-head-side-virus', 'For headaches, muscle pain, and joint relief'),
(2, 'Vitamins', 'fas fa-capsules', 'Essential vitamins and supplements'),
(3, 'Diabetes Care', 'fas fa-syringe', 'Glucose monitors and medications'),
(4, 'Heart Care', 'fas fa-heartbeat', 'For cardiovascular health'),
(5, 'Digestive Health', 'fas fa-stomach', 'For indigestion and acidity'),
(6, 'Skin Care', 'fas fa-spa', 'Creams and treatments'),
(7, 'Baby Care', 'fas fa-baby', 'For infants and children'),
(8, 'First Aid', 'fas fa-first-aid', 'Bandages and antiseptics'),
(9, 'Eye Care', 'fas fa-eye', 'Eye drops and solutions'),
(10, 'Hair Care', 'fas fa-cut', 'For hair growth and health'),
(11, 'Oral Care', 'fas fa-tooth', 'Toothpaste and mouthwash'),
(12, 'Ortho Care', 'fas fa-bone', 'Supports and braces');

-- Update existing medicines with category_id and other fields
UPDATE medicines SET 
  category_id = 1,
  original_price = price * 1.2,
  discount = 15,
  rating = 4.5,
  reviews = 42,
  manufacturer = 'Generic Pharma',
  form = 'Tablet',
  is_featured = TRUE,
  is_new_arrival = TRUE
WHERE id = 1;

UPDATE medicines SET 
  category_id = 2,
  original_price = price * 1.3,
  discount = 20,
  rating = 4.8,
  reviews = 125,
  manufacturer = 'PharmaCorp',
  form = 'Capsule',
  is_bestseller = TRUE,
  is_essential = TRUE
WHERE id = 23;

UPDATE medicines SET 
  category_id = 8,
  original_price = price * 1.25,
  discount = 20,
  rating = 4.3,
  reviews = 89,
  manufacturer = 'HealthTech',
  form = 'Device',
  is_featured = TRUE
WHERE id = 2;

UPDATE medicines SET 
  category_id = 2,
  original_price = price * 1.18,
  discount = 15,
  rating = 4.6,
  reviews = 234,
  manufacturer = 'Wellness Labs',
  form = 'Sachet',
  is_new_arrival = TRUE
WHERE id = 20;

UPDATE medicines SET 
  category_id = 1,
  original_price = price * 1.33,
  discount = 25,
  rating = 4.4,
  reviews = 156,
  manufacturer = 'Generic Pharma',
  form = 'Tablet',
  is_bestseller = TRUE
WHERE id = 4;

-- Create indexes for better performance
CREATE INDEX idx_medicines_status ON medicines(status);
CREATE INDEX idx_medicines_category ON medicines(category_id);
CREATE INDEX idx_medicines_featured ON medicines(is_featured);
CREATE INDEX idx_medicines_new_arrival ON medicines(is_new_arrival);
CREATE INDEX idx_medicines_bestseller ON medicines(is_bestseller);
CREATE INDEX idx_medicines_essential ON medicines(is_essential);
CREATE INDEX idx_medicines_discount ON medicines(discount);
CREATE INDEX idx_medicines_rating ON medicines(rating);

CREATE INDEX idx_user_interactions_user ON user_interactions(user_id);
CREATE INDEX idx_user_interactions_type ON user_interactions(interaction_type);
CREATE INDEX idx_user_interactions_created ON user_interactions(created_at);

-- Create view for landing page statistics
CREATE OR REPLACE VIEW landing_stats AS
SELECT 
  COUNT(DISTINCT m.id) as total_products,
  COUNT(DISTINCT u.id) as total_customers,
  COUNT(DISTINCT o.id) as total_orders,
  ROUND(
    (COUNT(CASE WHEN o.status = 'Delivered' THEN 1 END) * 100.0 / NULLIF(COUNT(o.id), 0)), 1
  ) as delivery_success_rate
FROM medicines m
CROSS JOIN users u
CROSS JOIN orders o
WHERE m.status = 'active'
AND u.role = 'customer'
AND o.status IN ('Delivered', 'Cancelled');

-- Insert sample data for testing
INSERT IGNORE INTO medicines (id, name, description, price, original_price, image_url, category_id, rating, reviews, requires_prescription, manufacturer, form, is_featured, is_new_arrival, is_bestseller, is_essential, discount) VALUES
(25, 'Vitamin C 1000mg', 'Immune system support tablets', 120, 150, 'assets/image/vitamin-c.jpg', 2, 4.7, 89, FALSE, 'HealthPlus', 'Tablet', TRUE, FALSE, TRUE, TRUE, 20),
(26, 'Omega-3 Fish Oil', 'Heart health supplement', 180, 220, 'assets/image/fish-oil.jpg', 4, 4.6, 156, FALSE, 'NutriCorp', 'Capsule', FALSE, TRUE, TRUE, FALSE, 18),
(27, 'Probiotics 10B CFU', 'Digestive health supplement', 95, 120, 'assets/image/probiotics.jpg', 5, 4.5, 78, FALSE, 'GutHealth', 'Capsule', TRUE, FALSE, FALSE, TRUE, 21),
(28, 'Zinc 50mg', 'Immunity and skin health', 85, 100, 'assets/image/zinc.jpg', 2, 4.4, 92, FALSE, 'MineralCorp', 'Tablet', FALSE, TRUE, FALSE, FALSE, 15);

-- Update the landing stats view with better calculation
DROP VIEW IF EXISTS landing_stats;
CREATE VIEW landing_stats AS
SELECT 
  (SELECT COUNT(*) FROM medicines WHERE status = 'active') as total_products,
  (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
  (SELECT COUNT(*) FROM orders WHERE status IN ('Delivered', 'Cancelled')) as total_orders,
  ROUND(
    (SELECT COUNT(*) FROM orders WHERE status = 'Delivered') * 100.0 / 
    NULLIF((SELECT COUNT(*) FROM orders WHERE status IN ('Delivered', 'Cancelled')), 0), 1
  ) as delivery_success_rate;

-- Show the results
SELECT 'Landing page tables setup completed!' as status;
SELECT COUNT(*) as total_categories FROM categories;
SELECT COUNT(*) as total_medicines FROM medicines WHERE status = 'active';
SELECT * FROM landing_stats; 