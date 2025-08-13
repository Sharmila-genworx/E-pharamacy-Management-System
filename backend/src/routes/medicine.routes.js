const express = require('express');
const router = express.Router();
const medicineController = require('../controllers/medicine.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Public: Get all medicines (with optional search and pagination)
router.get('/', medicineController.getAllMedicines);

// Public: Get a single medicine
router.get('/:id', medicineController.getMedicineById);

// Add a new medicine (temporarily public for testing)
router.post('/', medicineController.addMedicine);

// Update a medicine (temporarily public for testing)
router.put('/:id', medicineController.updateMedicine);

// Delete a medicine (temporarily public for testing)
router.delete('/:id', medicineController.deleteMedicine);

// Admin: Update medicine stock/price (with auth)
router.put('/admin/medicines/:id', auth, admin, medicineController.updateMedicine);

module.exports = router;