const express = require('express');
const router = express.Router();
const sessionCartController = require('../controllers/session-cart.controller');
const auth = require('../middleware/auth');

// Session cart routes (all will be prefixed with /api)
router.post('/session-cart', sessionCartController.addToSessionCart);
router.get('/session-cart', sessionCartController.viewSessionCart);
router.put('/session-cart/:medicineId', sessionCartController.updateSessionCartItem);
router.delete('/session-cart/:medicineId', sessionCartController.removeSessionCartItem);
router.delete('/session-cart', sessionCartController.clearSessionCart);
router.post('/session-cart/checkout', auth, sessionCartController.convertSessionCartToOrder);

module.exports = router; 