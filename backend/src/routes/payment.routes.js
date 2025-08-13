const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const auth = require('../middleware/optionalAuth'); // Use optional auth for guest checkout

// Payment routes
router.post('/process-payment', auth, paymentController.processPayment);
router.get('/payment-details/:orderId', auth, paymentController.getPaymentDetails);
router.put('/payment-status/:orderId', auth, paymentController.updatePaymentStatus);

module.exports = router; 