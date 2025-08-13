const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reports.controller');
// const adminAuth = require('../middleware/admin'); // Add back when authentication is ready

// Sales Reports
router.get('/reports/sales-summary', reportsController.getSalesSummary);
router.get('/reports/sales-by-period', reportsController.getSalesByPeriod);
router.get('/reports/sales-by-category', reportsController.getSalesByCategory);

// Customer Reports
router.get('/reports/customer-analytics', reportsController.getCustomerAnalytics);
router.get('/reports/customer-growth', reportsController.getCustomerGrowth);
router.get('/reports/top-customers', reportsController.getTopCustomers);

// Product Reports
router.get('/reports/product-performance', reportsController.getProductPerformance);
router.get('/reports/inventory-status', reportsController.getInventoryStatus);
router.get('/reports/low-stock-alert', reportsController.getLowStockAlert);

// Order Reports
router.get('/reports/order-analytics', reportsController.getOrderAnalytics);
router.get('/reports/order-trends', reportsController.getOrderTrends);
router.get('/reports/delivery-performance', reportsController.getDeliveryPerformance);

// Financial Reports
router.get('/reports/revenue-analysis', reportsController.getRevenueAnalysis);
router.get('/reports/profit-margins', reportsController.getProfitMargins);
router.get('/reports/payment-methods', reportsController.getPaymentMethods);

// Export Reports
router.get('/reports/export/:type', reportsController.exportReport);

module.exports = router;
