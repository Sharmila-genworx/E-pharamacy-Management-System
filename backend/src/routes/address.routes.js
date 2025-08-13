const express = require('express');
const router = express.Router();
const addressController = require('../controllers/address.controller');
const auth = require('../middleware/auth');

router.get('/addresses', auth, addressController.getUserAddresses);
router.post('/addresses', auth, addressController.addAddress);

module.exports = router;