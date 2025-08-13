const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescription.controller');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload'); // Multer middleware
const admin = require('../middleware/admin');

// Customer uploads prescription
router.post('/', auth, upload.single('prescriptionImage'), prescriptionController.uploadPrescription);

// Admin verifies prescription
router.put('/:id', auth, admin, prescriptionController.verifyPrescription);

// (Optional) Patch for status update
router.patch('/:id/status', prescriptionController.updatePrescriptionStatus);

module.exports = router;