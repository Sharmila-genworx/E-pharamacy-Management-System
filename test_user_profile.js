const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testUsersAPI() {
  console.log('🧪 Testing Users API (Customer Management)...\n');

  try {
    // Test 1: Get all users (should only return customers, not admins)
    console.log('1. Testing GET /api/users');
    const response = await axios.get(`${BASE_URL}/users`);
    console.log('✅ GET /api/users - Success');
    console.log(`   Found ${response.data.length} users (customers only)`);
    
    // Check if any admin users are in the response
    const adminUsers = response.data.filter(user => user.role === 'admin');
    if (adminUsers.length > 0) {
      console.log('❌ Found admin users in response:', adminUsers.length);
    } else {
      console.log('✅ No admin users found in response (correct)');
    }
    
    // Show sample customer data
    if (response.data.length > 0) {
      console.log('\n   Sample customer data:');
      const sampleCustomer = response.data[0];
      console.log(`   - ID: ${sampleCustomer.id}`);
      console.log(`   - Name: ${sampleCustomer.name}`);
      console.log(`   - Email: ${sampleCustomer.email}`);
      console.log(`   - Phone: ${sampleCustomer.phone || 'Not provided'}`);
      console.log(`   - Role: ${sampleCustomer.role}`);
    }

    console.log('\n🎉 Users API test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testUsersAPI(); 