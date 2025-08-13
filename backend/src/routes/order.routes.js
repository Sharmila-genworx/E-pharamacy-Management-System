// d:/Angular-Frontend(Backup)/backend/src/routes/order.routes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Customer APIs
router.post('/order', auth, orderController.createOrder);
router.get('/orders/user', auth, orderController.getUserOrders);
router.get('/orders/:id', auth, orderController.getOrderDetails);
router.post('/orders/:id/prescription', auth, orderController.uploadPrescription);

// Admin APIs
router.get('/orders', auth, admin, orderController.getAllOrders);
router.get('/orders-details', auth, admin, orderController.getAllOrdersWithDetails);
router.patch('/orders/:orderId/status', auth, admin, orderController.updateOrderStatus);
router.patch('/prescriptions/:prescriptionId/status', auth, admin, orderController.updatePrescriptionStatus);
router.post('/orders/:id/approve-rx', auth, admin, orderController.approveOrder);
router.patch('/orders/:id/cancel', auth, orderController.cancelOrder);

module.exports = router;