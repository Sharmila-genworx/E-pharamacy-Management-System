# 🛒 E-Pharmacy Order Management Workflow & Database Integration

## 📋 Table of Contents
1. [Order Management Workflow](#order-management-workflow)
2. [MySQL Database Schema](#mysql-database-schema)
3. [Backend API Integration](#backend-api-integration)
4. [Customer-Admin Order Flow](#customer-admin-order-flow)
5. [Database Connection Setup](#database-connection-setup)
6. [Implementation Steps](#implementation-steps)

---

## 🔄 Order Management Workflow

### **Complete Order Lifecycle**

```mermaid
graph TD
    A[Customer Places Order] --> B{Prescription Required?}
    B -->|Yes| C[Order Status: RX Pending]
    B -->|No| D[Order Status: Pending]
    
    C --> E[Customer Uploads Prescription]
    E --> F[Admin Reviews Prescription]
    F -->|Approved| G[Order Status: Confirmed]
    F -->|Rejected| H[Order Status: Cancelled]
    
    D --> G
    G --> I[Payment Processing]
    I -->|Payment Success| J[Order Status: Processing]
    I -->|Payment Failed| K[Order Status: Awaiting Payment]
    
    J --> L[Admin Prepares Order]
    L --> M[Order Status: Shipped]
    M --> N[Delivery Tracking]
    N --> O[Order Status: Delivered]
    
    H --> P[Refund Processing]
    K --> Q[Payment Retry]
    Q --> I
```

### **Status Transitions**

| Current Status | Next Possible Status | Trigger | Admin Action |
|----------------|---------------------|---------|--------------|
| **Pending** | Confirmed | Admin approval | Review order details |
| **RX Pending** | Confirmed/Cancelled | Prescription review | Approve/reject prescription |
| **Confirmed** | Processing | Payment received | Begin order processing |
| **Processing** | Shipped | Order packaged | Update shipping details |
| **Shipped** | Delivered | Delivery confirmed | Mark as delivered |
| **Awaiting Payment** | Processing/Cancelled | Payment status | Monitor payment |

---

## 🗄️ MySQL Database Schema

### **Core Order Tables**

```sql
-- Orders table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'rx_pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'awaiting_payment') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    shipping_address TEXT,
    billing_address TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    price_at_time DECIMAL(10,2) NOT NULL,
    prescription_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE SET NULL
);

-- Prescriptions table
CREATE TABLE prescriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    medicine_id INT NOT NULL,
    order_id INT NOT NULL,
    prescription_image VARCHAR(500),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    admin_notes TEXT,
    reviewed_by INT,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Order status history table
CREATE TABLE order_status_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    notes TEXT,
    changed_by INT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
);
```

### **Database Relationships**

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--o{ PRESCRIPTIONS : requires
    MEDICINES ||--o{ ORDER_ITEMS : included_in
    USERS ||--o{ PRESCRIPTIONS : uploads
    ORDERS ||--o{ ORDER_STATUS_HISTORY : tracks
    USERS ||--o{ ORDER_STATUS_HISTORY : updates

    USERS {
        int id PK
        string name
        string email
        string role
        boolean is_active
    }

    ORDERS {
        int id PK
        int user_id FK
        string order_number
        decimal total_amount
        string status
        string payment_status
        text shipping_address
        timestamp created_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int medicine_id FK
        int quantity
        decimal price_at_time
        int prescription_id FK
    }

    PRESCRIPTIONS {
        int id PK
        int user_id FK
        int medicine_id FK
        int order_id FK
        string prescription_image
        string status
        text admin_notes
        int reviewed_by FK
    }

    ORDER_STATUS_HISTORY {
        int id PK
        int order_id FK
        string status
        text notes
        int changed_by FK
        timestamp changed_at
    }
```

---

## 🔌 Backend API Integration

### **Order Management APIs**

```javascript
// backend/src/routes/order.routes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Customer APIs
router.post('/orders', auth, orderController.createOrder);
router.get('/orders/user', auth, orderController.getUserOrders);
router.get('/orders/:id', auth, orderController.getOrderDetails);
router.post('/orders/:id/prescription', auth, orderController.uploadPrescription);

// Admin APIs
router.get('/orders', auth, admin, orderController.getAllOrders);
router.patch('/orders/:id/status', auth, admin, orderController.updateOrderStatus);
router.post('/orders/:id/approve-rx', auth, admin, orderController.approvePrescription);
router.post('/orders/:id/reject-rx', auth, admin, orderController.rejectPrescription);
router.get('/orders/analytics', auth, admin, orderController.getOrderAnalytics);

module.exports = router;
```

### **Order Controller Implementation**

```javascript
// backend/src/controllers/order.controller.js
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class OrderController {
    // Create new order
    async createOrder(req, res) {
        try {
            const { items, shipping_address, total_amount } = req.body;
            const user_id = req.user.id;
            const order_number = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

            // Start transaction
            const connection = await db.getConnection();
            await connection.beginTransaction();

            try {
                // Create order
                const [orderResult] = await connection.execute(
                    'INSERT INTO orders (user_id, order_number, total_amount, shipping_address, status) VALUES (?, ?, ?, ?, ?)',
                    [user_id, order_number, total_amount, JSON.stringify(shipping_address), 'pending']
                );

                const order_id = orderResult.insertId;

                // Add order items
                for (const item of items) {
                    await connection.execute(
                        'INSERT INTO order_items (order_id, medicine_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                        [order_id, item.medicine_id, item.quantity, item.price]
                    );
                }

                // Check if prescription required
                const prescriptionRequired = items.some(item => item.prescription_required);
                if (prescriptionRequired) {
                    await connection.execute(
                        'UPDATE orders SET status = ? WHERE id = ?',
                        ['rx_pending', order_id]
                    );
                }

                await connection.commit();
                connection.release();

                res.status(201).json({
                    success: true,
                    message: 'Order created successfully',
                    order_id,
                    order_number
                });

            } catch (error) {
                await connection.rollback();
                connection.release();
                throw error;
            }

        } catch (error) {
            console.error('Create order error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create order',
                error: error.message
            });
        }
    }

    // Get all orders (admin)
    async getAllOrders(req, res) {
        try {
            const { page = 1, limit = 10, status, search } = req.query;
            const offset = (page - 1) * limit;

            let query = `
                SELECT o.*, u.name as customer_name, u.email as customer_email
                FROM orders o
                JOIN users u ON o.user_id = u.id
                WHERE 1=1
            `;
            const params = [];

            if (status && status !== 'all') {
                query += ' AND o.status = ?';
                params.push(status);
            }

            if (search) {
                query += ' AND (u.name LIKE ? OR o.order_number LIKE ?)';
                params.push(`%${search}%`, `%${search}%`);
            }

            query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
            params.push(parseInt(limit), offset);

            const [orders] = await db.execute(query, params);

            // Get total count
            const [countResult] = await db.execute(
                'SELECT COUNT(*) as total FROM orders o JOIN users u ON o.user_id = u.id',
                []
            );

            res.json({
                success: true,
                orders,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(countResult[0].total / limit),
                    total_items: countResult[0].total,
                    items_per_page: parseInt(limit)
                }
            });

        } catch (error) {
            console.error('Get orders error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch orders',
                error: error.message
            });
        }
    }

    // Update order status
    async updateOrderStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, notes } = req.body;
            const admin_id = req.user.id;

            // Update order status
            await db.execute(
                'UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?',
                [status, id]
            );

            // Add to status history
            await db.execute(
                'INSERT INTO order_status_history (order_id, status, notes, changed_by) VALUES (?, ?, ?, ?)',
                [id, status, notes, admin_id]
            );

            res.json({
                success: true,
                message: 'Order status updated successfully'
            });

        } catch (error) {
            console.error('Update order status error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to update order status',
                error: error.message
            });
        }
    }

    // Approve prescription
    async approvePrescription(req, res) {
        try {
            const { id } = req.params;
            const { prescription_id } = req.body;
            const admin_id = req.user.id;

            // Update prescription status
            await db.execute(
                'UPDATE prescriptions SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
                ['approved', admin_id, prescription_id]
            );

            // Update order status
            await db.execute(
                'UPDATE orders SET status = ? WHERE id = ?',
                ['confirmed', id]
            );

            res.json({
                success: true,
                message: 'Prescription approved successfully'
            });

        } catch (error) {
            console.error('Approve prescription error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to approve prescription',
                error: error.message
            });
        }
    }
}

module.exports = new OrderController();
```

---

## 👥 Customer-Admin Order Flow

### **Customer Order Journey**

```mermaid
sequenceDiagram
    participant C as Customer
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    participant A as Admin

    C->>F: Browse medicines
    F->>B: GET /api/medicines
    B->>DB: SELECT medicines
    DB-->>B: Medicines data
    B-->>F: Medicines list
    F-->>C: Display medicines

    C->>F: Add to cart
    F->>B: POST /api/cart/add
    B->>DB: INSERT cart_items
    DB-->>B: Cart updated
    B-->>F: Cart confirmation
    F-->>C: Cart updated

    C->>F: Proceed to checkout
    F->>B: POST /api/orders
    B->>DB: INSERT orders
    B->>DB: INSERT order_items
    DB-->>B: Order created
    B-->>F: Order confirmation
    F-->>C: Order placed

    alt Prescription Required
        C->>F: Upload prescription
        F->>B: POST /api/orders/:id/prescription
        B->>DB: INSERT prescriptions
        DB-->>B: Prescription saved
        B-->>F: Upload success
        F-->>C: Prescription uploaded
    end

    A->>F: Login to admin panel
    F->>B: GET /api/orders
    B->>DB: SELECT orders with filters
    DB-->>B: Orders data
    B-->>F: Orders list
    F-->>A: Display orders

    A->>F: Review prescription
    F->>B: POST /api/orders/:id/approve-rx
    B->>DB: UPDATE prescriptions status
    B->>DB: UPDATE orders status
    DB-->>B: Status updated
    B-->>F: Approval success
    F-->>A: Prescription approved

    A->>F: Update order status
    F->>B: PATCH /api/orders/:id/status
    B->>DB: UPDATE orders status
    B->>DB: INSERT order_status_history
    DB-->>B: Status updated
    B-->>F: Status change success
    F-->>A: Order status updated

    B->>C: Email notification (status change)
```

### **Real-time Communication Flow**

```javascript
// Frontend Service - Order Updates
@Injectable()
export class OrderService {
    private orderUpdates = new Subject<Order>();

    // Subscribe to order updates
    subscribeToOrderUpdates(orderId: string): Observable<Order> {
        return this.http.get<Order>(`/api/orders/${orderId}/updates`, { withCredentials: true })
            .pipe(
                retry(3),
                catchError(error => {
                    console.error('Order update error:', error);
                    return EMPTY;
                })
            );
    }

    // Admin: Update order status
    updateOrderStatus(orderId: number, status: string, notes?: string): Observable<any> {
        return this.http.patch(`/api/orders/${orderId}/status`, { status, notes }, { withCredentials: true })
            .pipe(
                tap(() => {
                    // Notify customer via email/SMS
                    this.notifyCustomer(orderId, status);
                })
            );
    }

    // Notify customer of status change
    private notifyCustomer(orderId: number, status: string): void {
        this.http.post(`/api/orders/${orderId}/notify`, { status }, { withCredentials: true })
            .subscribe({
                next: () => console.log('Customer notified'),
                error: (error) => console.error('Notification failed:', error)
            });
    }
}
```

---

## 🔗 Database Connection Setup

### **MySQL Connection Configuration**

```javascript
// backend/src/config/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'e_pharmacy',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true
};

const pool = mysql.createPool(dbConfig);

// Test database connection
pool.getConnection()
    .then(connection => {
        console.log('✅ Database connected successfully');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err);
        process.exit(1);
    });

module.exports = pool;
```

### **Environment Variables**

```env
# backend/.env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=e_pharmacy
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration
ACCESS_SECRET=your-super-secret-access-key-2024
REFRESH_SECRET=your-super-secret-refresh-key-2024

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

## 🚀 Implementation Steps

### **Step 1: Database Setup**

```bash
# 1. Create database and tables
mysql -u root -p < backend/setup_database.sql

# 2. Verify tables created
mysql -u root -p e_pharmacy -e "SHOW TABLES;"

# 3. Check sample data
mysql -u root -p e_pharmacy -e "SELECT * FROM orders LIMIT 5;"
```

### **Step 2: Backend Setup**

```bash
# 1. Install dependencies
cd backend
npm install mysql2 express cors dotenv bcryptjs jsonwebtoken

# 2. Create .env file
cp env.example .env
# Edit .env with your database credentials

# 3. Start backend server
node app.js
```

### **Step 3: Frontend Integration**

```bash
# 1. Install dependencies
cd e-pharama
npm install

# 2. Start frontend server
ng serve

# 3. Test API connection
curl http://localhost:3000/api/orders
```

### **Step 4: Test Order Flow**

```bash
# 1. Create test order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "items": [
      {
        "medicine_id": 1,
        "quantity": 2,
        "price": 10.99
      }
    ],
    "shipping_address": "123 Main St, City, State",
    "total_amount": 21.98
  }'

# 2. Get all orders (admin)
curl -X GET http://localhost:3000/api/orders \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"

# 3. Update order status
curl -X PATCH http://localhost:3000/api/orders/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -d '{
    "status": "confirmed",
    "notes": "Order approved"
  }'
```

### **Step 5: Monitor Database**

```sql
-- Check order status
SELECT 
    o.id,
    o.order_number,
    u.name as customer_name,
    o.status,
    o.total_amount,
    o.created_at
FROM orders o
JOIN users u ON o.user_id = u.id
ORDER BY o.created_at DESC;

-- Check prescription status
SELECT 
    p.id,
    p.status,
    u.name as customer_name,
    m.name as medicine_name,
    p.created_at
FROM prescriptions p
JOIN users u ON p.user_id = u.id
JOIN medicines m ON p.medicine_id = m.id
WHERE p.status = 'pending';

-- Check order status history
SELECT 
    osh.order_id,
    osh.status,
    osh.notes,
    u.name as changed_by,
    osh.changed_at
FROM order_status_history osh
JOIN users u ON osh.changed_by = u.id
ORDER BY osh.changed_at DESC;
```

---

## 📊 Monitoring & Analytics

### **Order Analytics Queries**

```sql
-- Daily order count
SELECT 
    DATE(created_at) as date,
    COUNT(*) as order_count,
    SUM(total_amount) as total_revenue
FROM orders 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Order status distribution
SELECT 
    status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM orders), 2) as percentage
FROM orders
GROUP BY status;

-- Top selling medicines
SELECT 
    m.name,
    SUM(oi.quantity) as total_quantity,
    SUM(oi.quantity * oi.price_at_time) as total_revenue
FROM order_items oi
JOIN medicines m ON oi.medicine_id = m.id
JOIN orders o ON oi.order_id = o.id
WHERE o.status IN ('confirmed', 'processing', 'shipped', 'delivered')
GROUP BY m.id, m.name
ORDER BY total_quantity DESC
LIMIT 10;
```

This comprehensive workflow provides the complete order management system with MySQL database integration and customer-admin communication flow for the E-Pharmacy application. 