// Update prescription status (admin)
exports.updatePrescriptionStatus = async (req, res) => {
  const { id } = req.params; // prescriptionId
  const { status, adminId } = req.body;
  try {
    const prescription = await Prescription.findById(id);
    if (!prescription) return res.status(404).json({ message: 'Not found' });

    prescription.status = status;
    prescription.verifiedBy = adminId;
    prescription.verifiedAt = new Date();
    await prescription.save();

    // Optionally, notify user

    res.json({ message: 'Prescription status updated', prescription });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Upload prescription (customer)
exports.uploadPrescription = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    // Save file path (local storage)
    const imageUrl = `/uploads/prescriptions/${req.file.filename}`;
    // Insert prescription record (replace with ORM if needed)
    const [result] = await pool.query(
      'INSERT INTO prescriptions (user_id, image_url, status, expiry_date) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))',
      [userId, imageUrl, 'pending']
    );
    res.status(201).json({
      success: true,
      prescriptionId: result.insertId,
      imageUrl
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Prescription upload failed' });
  }
};

// Verify prescription (admin)
exports.verifyPrescription = async (req, res) => {
  try {
    const prescriptionId = req.params.id;
    const { status, remarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    // Update prescription (replace with ORM if needed)
    await pool.query(
      'UPDATE prescriptions SET status = ?, remarks = ?, verified_at = NOW() WHERE id = ?',
      [status, remarks, prescriptionId]
    );
    res.json({
      success: true,
      prescriptionId,
      status
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Prescription verification failed' });
  }
};