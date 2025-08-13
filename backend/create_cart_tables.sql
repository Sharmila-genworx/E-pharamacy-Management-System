-- Create carts table
CREATE TABLE IF NOT EXISTS carts (
    cart_id VARCHAR(36) PRIMARY KEY,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create cart_items table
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
);

-- Create indexes for better performance
CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX idx_cart_items_medicine_id ON cart_items(medicine_id);

-- Insert sample data (optional)
-- INSERT INTO carts (cart_id, user_id) VALUES 
-- ('550e8400-e29b-41d4-a716-446655440000', 1),
-- ('550e8400-e29b-41d4-a716-446655440001', 2);

-- INSERT INTO cart_items (cart_id, medicine_id, quantity, price_at_addition) VALUES 
-- ('550e8400-e29b-41d4-a716-446655440000', 1, 2, 90.00),
-- ('550e8400-e29b-41d4-a716-446655440000', 2, 1, 150.00),
-- ('550e8400-e29b-41d4-a716-446655440001', 3, 3, 360.00); 