const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

// Test data
const testUser = {
  email: 'test@example.com',
  password: 'password123'
};

const testMedicine = {
  medicine_id: 1,
  quantity: 2
};

async function testDirectPurchase() {
  console.log('🧪 Testing Direct Purchase Functionality...\n');
  
  try {
    // First, let's try to login to get authentication
    console.log('1. Attempting to login...');
    const loginResponse = await axios.post(`${BASE_URL}/login`, testUser, {
      withCredentials: true
    });
    console.log('✅ Login response:', loginResponse.data);
    
    // Test direct purchase
    console.log('\n2. Testing direct purchase...');
    const purchaseResponse = await axios.post(`${BASE_URL}/direct-purchase`, testMedicine, {
      withCredentials: true
    });
    console.log('✅ Direct purchase response:', purchaseResponse.data);
    
    // Test getting pending orders
    console.log('\n3. Testing get pending orders...');
    const ordersResponse = await axios.get(`${BASE_URL}/pending-orders`, {
      withCredentials: true
    });
    console.log('✅ Pending orders response:', ordersResponse.data);
    
  } catch (error) {
    console.log('❌ Direct purchase test failed:', error.response?.data || error.message);
  }
}

async function testSessionCart() {
  console.log('\n🧪 Testing Session Cart Functionality...\n');
  
  try {
    // Test adding to session cart
    console.log('1. Adding item to session cart...');
    const addResponse = await axios.post(`${BASE_URL}/session-cart`, testMedicine, {
      withCredentials: true
    });
    console.log('✅ Add to session cart response:', addResponse.data);
    
    // Test viewing session cart
    console.log('\n2. Viewing session cart...');
    const viewResponse = await axios.get(`${BASE_URL}/session-cart`, {
      withCredentials: true
    });
    console.log('✅ View session cart response:', viewResponse.data);
    
    // Test updating session cart item
    console.log('\n3. Updating session cart item...');
    const updateResponse = await axios.put(`${BASE_URL}/session-cart/${testMedicine.medicine_id}`, {
      quantity: 3
    }, {
      withCredentials: true
    });
    console.log('✅ Update session cart response:', updateResponse.data);
    
    // Test viewing updated cart
    console.log('\n4. Viewing updated session cart...');
    const updatedViewResponse = await axios.get(`${BASE_URL}/session-cart`, {
      withCredentials: true
    });
    console.log('✅ Updated session cart response:', updatedViewResponse.data);
    
  } catch (error) {
    console.log('❌ Session cart test failed:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting New Cart Functionality Tests...\n');
  
  await testDirectPurchase();
  await testSessionCart();
  
  console.log('\n🎉 All tests completed!');
}

runTests(); 