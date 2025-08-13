const express = require('express');
const router = express.Router();
const directPurchaseController = require('../controllers/direct-purchase.controller');
const auth = require('../middleware/auth');

// Direct purchase routes (all will be prefixed with /api)
router.post('/direct-purchase', auth, directPurchaseController.addToOrder);
router.get('/pending-orders', auth, directPurchaseController.getPendingOrders);

module.exports = router; 