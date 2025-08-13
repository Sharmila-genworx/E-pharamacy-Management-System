USE pharamacy;

-- Add missing columns to medicines table (run each ALTER statement separately)
ALTER TABLE medicines ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;
ALTER TABLE medicines ADD COLUMN is_new_arrival BOOLEAN DEFAULT FALSE;
ALTER TABLE medicines ADD COLUMN is_bestseller BOOLEAN DEFAULT FALSE;
ALTER TABLE medicines ADD COLUMN is_essential BOOLEAN DEFAULT FALSE;
ALTER TABLE medicines ADD COLUMN discount DECIMAL(5,2) DEFAULT 0;
ALTER TABLE medicines ADD COLUMN original_price DECIMAL(10,2);
ALTER TABLE medicines ADD COLUMN category_id INT;
ALTER TABLE medicines ADD COLUMN rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE medicines ADD COLUMN reviews INT DEFAULT 0;
ALTER TABLE medicines ADD COLUMN manufacturer VARCHAR(100);
ALTER TABLE medicines ADD COLUMN form VARCHAR(50);
ALTER TABLE medicines ADD COLUMN expiry_date DATE;
ALTER TABLE medicines ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE medicines ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Create categories table if it doesn't exist
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(100) DEFAULT 'fas fa-pills',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create user_interactions table if it doesn't exist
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

-- Update some existing medicines with sample data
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
WHERE id = 2;

UPDATE medicines SET 
  category_id = 8,
  original_price = price * 1.25,
  discount = 20,
  rating = 4.3,
  reviews = 89,
  manufacturer = 'HealthTech',
  form = 'Device',
  is_featured = TRUE
WHERE id = 3;

-- Show the results
SELECT 'Medicines table updated successfully!' as status;
SELECT COUNT(*) as total_categories FROM categories;
SELECT COUNT(*) as total_medicines FROM medicines WHERE status = 'active'; 