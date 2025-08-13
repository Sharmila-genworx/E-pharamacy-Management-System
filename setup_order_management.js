#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

console.log('🛒 E-Pharmacy Order Management Setup');
console.log('=====================================\n');

class OrderManagementSetup {
    constructor() {
        this.dbConfig = {
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME || 'e_pharmacy'
        };
    }

    // Test database connection
    async testDatabaseConnection() {
        console.log('🔗 Testing database connection...');
        
        try {
            const connection = await mysql.createConnection(this.dbConfig);
            console.log('✅ Database connection successful');
            
            // Test basic queries
            const [tables] = await connection.execute('SHOW TABLES');
            console.log(`📋 Found ${tables.length} tables in database`);
            
            await connection.end();
            return true;
        } catch (error) {
            console.error('❌ Database connection failed:', error.message);
            return false;
        }
    }

    // Check required tables
    async checkRequiredTables() {
        console.log('\n📊 Checking required tables...');
        
        const requiredTables = [
            'users', 'medicines', 'orders', 'order_items', 
            'prescriptions', 'order_status_history'
        ];

        try {
            const connection = await mysql.createConnection(this.dbConfig);
            
            for (const table of requiredTables) {
                try {
                    const [result] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
                    console.log(`✅ ${table}: ${result[0].count} records`);
                } catch (error) {
                    console.log(`❌ ${table}: Table missing or error`);
                }
            }
            
            await connection.end();
        } catch (error) {
            console.error('Error checking tables:', error.message);
        }
    }

    // Create sample order data
    async createSampleOrders() {
        console.log('\n📝 Creating sample order data...');
        
        try {
            const connection = await mysql.createConnection(this.dbConfig);
            
            // Check if we have users and medicines
            const [users] = await connection.execute('SELECT id FROM users LIMIT 1');
            const [medicines] = await connection.execute('SELECT id FROM medicines LIMIT 1');
            
            if (users.length === 0 || medicines.length === 0) {
                console.log('⚠️  Need users and medicines before creating orders');
                await connection.end();
                return;
            }

            const userId = users[0].id;
            const medicineId = medicines[0].id;

            // Create sample order
            const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            const [orderResult] = await connection.execute(
                'INSERT INTO orders (user_id, order_number, total_amount, status, shipping_address) VALUES (?, ?, ?, ?, ?)',
                [userId, orderNumber, 25.99, 'pending', JSON.stringify({
                    address: '123 Sample St',
                    city: 'Sample City',
                    state: 'Sample State',
                    zip: '12345'
                })]
            );

            const orderId = orderResult.insertId;

            // Create order item
            await connection.execute(
                'INSERT INTO order_items (order_id, medicine_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                [orderId, medicineId, 2, 12.99]
            );

            console.log(`✅ Created sample order: ${orderNumber} (ID: ${orderId})`);
            await connection.end();
            
        } catch (error) {
            console.error('Error creating sample orders:', error.message);
        }
    }

    // Test API endpoints
    async testAPIEndpoints() {
        console.log('\n🌐 Testing API endpoints...');
        
        const endpoints = [
            { method: 'GET', url: 'http://localhost:3000/api/orders', description: 'Get all orders' },
            { method: 'GET', url: 'http://localhost:3000/api/medicines', description: 'Get all medicines' },
            { method: 'GET', url: 'http://localhost:3000/api/users', description: 'Get all users' }
        ];

        const https = require('https');
        const http = require('http');

        for (const endpoint of endpoints) {
            try {
                const url = new URL(endpoint.url);
                const options = {
                    hostname: url.hostname,
                    port: url.port,
                    path: url.pathname,
                    method: endpoint.method
                };

                const request = (url.protocol === 'https:' ? https : http).request(options, (res) => {
                    console.log(`✅ ${endpoint.description}: ${res.statusCode}`);
                });

                request.on('error', (error) => {
                    console.log(`❌ ${endpoint.description}: ${error.message}`);
                });

                request.end();
            } catch (error) {
                console.log(`❌ ${endpoint.description}: ${error.message}`);
            }
        }
    }

    // Generate setup commands
    generateSetupCommands() {
        console.log('\n🚀 Setup Commands:');
        console.log('==================');
        
        console.log('\n1. Database Setup:');
        console.log('   mysql -u root -p < backend/setup_database.sql');
        console.log('   mysql -u root -p e_pharmacy -e "SELECT COUNT(*) FROM orders;"');
        
        console.log('\n2. Backend Setup:');
        console.log('   cd backend');
        console.log('   npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');
        console.log('   cp env.example .env');
        console.log('   # Edit .env with your database credentials');
        console.log('   node app.js');
        
        console.log('\n3. Frontend Setup:');
        console.log('   cd e-pharama');
        console.log('   npm install');
        console.log('   ng serve');
        
        console.log('\n4. Test Order Flow:');
        console.log('   # Create test order');
        console.log('   curl -X POST http://localhost:3000/api/orders \\');
        console.log('     -H "Content-Type: application/json" \\');
        console.log('     -H "Authorization: Bearer YOUR_JWT_TOKEN" \\');
        console.log('     -d \'{"items":[{"medicine_id":1,"quantity":2,"price":10.99}],"total_amount":21.98}\'');
        
        console.log('\n   # Get orders (admin)');
        console.log('   curl -X GET http://localhost:3000/api/orders \\');
        console.log('     -H "Authorization: Bearer ADMIN_JWT_TOKEN"');
    }

    // Show order management features
    showOrderManagementFeatures() {
        console.log('\n📋 Order Management Features:');
        console.log('============================');
        
        console.log('\n🔍 Admin Features:');
        console.log('  • View all orders with pagination');
        console.log('  • Filter orders by status, date, customer');
        console.log('  • Search orders by order number or customer name');
        console.log('  • Update order status (Pending → Confirmed → Processing → Shipped → Delivered)');
        console.log('  • Review and approve/reject prescriptions');
        console.log('  • Export order data to PDF/Excel');
        console.log('  • Real-time order notifications');
        
        console.log('\n👤 Customer Features:');
        console.log('  • Place orders with medicine selection');
        console.log('  • Upload prescriptions for prescription-required medicines');
        console.log('  • Track order status in real-time');
        console.log('  • View order history and details');
        console.log('  • Receive email/SMS notifications');
        
        console.log('\n💊 Prescription Management:');
        console.log('  • Upload prescription images');
        console.log('  • Admin review and approval process');
        console.log('  • Prescription status tracking');
        console.log('  • Secure prescription storage');
    }

    // Show database schema
    showDatabaseSchema() {
        console.log('\n🗄️  Database Schema:');
        console.log('===================');
        
        console.log('\n📊 Core Tables:');
        console.log('  • orders - Main order information');
        console.log('  • order_items - Individual items in orders');
        console.log('  • prescriptions - Prescription uploads and status');
        console.log('  • order_status_history - Order status change tracking');
        console.log('  • users - Customer and admin accounts');
        console.log('  • medicines - Product catalog');
        
        console.log('\n🔗 Key Relationships:');
        console.log('  • orders.user_id → users.id');
        console.log('  • order_items.order_id → orders.id');
        console.log('  • order_items.medicine_id → medicines.id');
        console.log('  • prescriptions.order_id → orders.id');
        console.log('  • order_status_history.order_id → orders.id');
    }

    // Main execution
    async run() {
        console.log('Starting order management setup...\n');
        
        // Test database connection
        const dbConnected = await this.testDatabaseConnection();
        
        if (dbConnected) {
            // Check tables
            await this.checkRequiredTables();
            
            // Create sample data
            await this.createSampleOrders();
            
            // Test API endpoints
            await this.testAPIEndpoints();
        }
        
        // Show features and schema
        this.showOrderManagementFeatures();
        this.showDatabaseSchema();
        
        // Generate setup commands
        this.generateSetupCommands();
        
        console.log('\n📋 Next Steps:');
        console.log('==============');
        console.log('1. Set up your MySQL database using the provided schema');
        console.log('2. Configure backend environment variables');
        console.log('3. Start backend server on port 3000');
        console.log('4. Start frontend server on port 4200');
        console.log('5. Test the order management workflow');
        console.log('6. Check the ORDER_MANAGEMENT_WORKFLOW.md for detailed implementation');
        
        if (!dbConnected) {
            console.log('\n⚠️  Database connection failed. Please check your MySQL configuration.');
        } else {
            console.log('\n✅ Setup completed successfully!');
        }
    }
}

// Run the setup
const setup = new OrderManagementSetup();
setup.run().catch(console.error); 