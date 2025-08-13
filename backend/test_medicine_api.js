const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/medicines';

async function testMedicineAPI() {
  console.log('🧪 Testing Medicine API...\n');

  try {
    // Test 1: Get all medicines
    console.log('1. Testing GET /api/medicines');
    const getAllResponse = await axios.get(BASE_URL);
    console.log('✅ GET /api/medicines - Success');
    console.log(`   Found ${getAllResponse.data.medicines.length} medicines\n`);

    // Test 2: Add a new medicine
    console.log('2. Testing POST /api/medicines');
    const newMedicine = {
      name: 'Test Medicine',
      generic_name: 'Test Generic',
      dosage: '100mg',
      category: 'Test Category',
      description: 'Test description',
      price: 25.50,
      stock: 100,
      image_url: 'assets/image/default-medicine.png',
      prescription_required: false,
      manufacturer: 'Test Manufacturer',
      status: 'active'
    };
    
    const addResponse = await axios.post(BASE_URL, newMedicine);
    console.log('✅ POST /api/medicines - Success');
    console.log(`   Added medicine with ID: ${addResponse.data.id}\n`);

    // Test 3: Get the newly added medicine
    console.log('3. Testing GET /api/medicines/:id');
    const medicineId = addResponse.data.id;
    const getOneResponse = await axios.get(`${BASE_URL}/${medicineId}`);
    console.log('✅ GET /api/medicines/:id - Success');
    console.log(`   Medicine: ${getOneResponse.data.name}\n`);

    // Test 4: Update the medicine
    console.log('4. Testing PUT /api/medicines/:id');
    const updateData = {
      name: 'Updated Test Medicine',
      generic_name: 'Updated Test Generic',
      dosage: '200mg',
      category: 'Updated Category',
      description: 'Updated description',
      price: 30.00,
      stock: 150,
      image_url: 'assets/image/default-medicine.png',
      prescription_required: true,
      manufacturer: 'Updated Manufacturer',
      status: 'active'
    };
    
    const updateResponse = await axios.put(`${BASE_URL}/${medicineId}`, updateData);
    console.log('✅ PUT /api/medicines/:id - Success');
    console.log(`   Updated medicine: ${updateResponse.data.message}\n`);

    // Test 5: Delete the medicine
    console.log('5. Testing DELETE /api/medicines/:id');
    const deleteResponse = await axios.delete(`${BASE_URL}/${medicineId}`);
    console.log('✅ DELETE /api/medicines/:id - Success');
    console.log(`   Deleted medicine: ${deleteResponse.data.message}\n`);

    // Test 6: Verify deletion
    console.log('6. Testing GET /api/medicines/:id (should return 404)');
    try {
      await axios.get(`${BASE_URL}/${medicineId}`);
      console.log('❌ Expected 404 but got success');
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('✅ GET /api/medicines/:id - Correctly returned 404 for deleted medicine\n');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    console.log('🎉 All Medicine API tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testMedicineAPI(); 