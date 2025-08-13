-- Create medicines table
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    dosage VARCHAR(100),
    category VARCHAR(100),
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    prescription_required BOOLEAN DEFAULT FALSE,
    manufacturer VARCHAR(255),
    status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_medicines_name ON medicines(name);
CREATE INDEX idx_medicines_category ON medicines(category);
CREATE INDEX idx_medicines_status ON medicines(status);
CREATE INDEX idx_medicines_stock ON medicines(stock);

-- Insert sample medicines data
INSERT INTO medicines (name, generic_name, dosage, category, description, price, stock, image_url, prescription_required, manufacturer, status) VALUES
('Paracetamol', 'Acetaminophen', '500mg', 'Pain Relief', 'Fever reducer and pain reliever', 25.00, 100, 'assets/image/default-medicine.png', FALSE, 'Acme Pharma', 'active'),
('Amoxicillin', 'Amoxicillin', '250mg', 'Antibiotic', 'Antibiotic for bacterial infections', 50.00, 50, 'assets/image/default-medicine.png', TRUE, 'MediCare', 'active'),
('Cetirizine', 'Cetirizine', '10mg', 'Antihistamine', 'Allergy relief medication', 15.00, 75, 'assets/image/default-medicine.png', FALSE, 'AllergyCo', 'active'),
('Omeprazole', 'Omeprazole', '20mg', 'Digestive Health', 'Acid reflux and ulcer treatment', 35.00, 60, 'assets/image/default-medicine.png', TRUE, 'DigestHealth', 'active'),
('Vitamin C', 'Ascorbic Acid', '500mg', 'Vitamins', 'Immune system support', 20.00, 120, 'assets/image/default-medicine.png', FALSE, 'VitaCorp', 'active'); 