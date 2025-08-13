const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
// const adminAuth = require('../middleware/admin'); // Temporarily commented out for testing

// Dashboard statistics - Remove adminAuth temporarily for testing
router.get('/dashboard/stats', dashboardController.getStats);

// Recent orders
router.get('/dashboard/recent-orders', dashboardController.getRecentOrders);

// Low stock medicines
router.get('/dashboard/low-stock', dashboardController.getLowStockMedicines);

// Sales trend data
router.get('/dashboard/sales-trend', dashboardController.getSalesTrend);

// Customer acquisition data
router.get('/dashboard/customer-acquisition', dashboardController.getCustomerAcquisition);

// Order status distribution
router.get('/dashboard/order-status', dashboardController.getOrderStatusDistribution);

// Sales by category
router.get('/dashboard/sales-by-category', dashboardController.getSalesByCategory);

// Top selling products
router.get('/dashboard/top-products', dashboardController.getTopProducts);

module.exports = router;
