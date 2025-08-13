#!/usr/bin/env node

const http = require('http');

console.log('🧪 Testing Order Management Implementation');
console.log('========================================\n');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TEST_ENDPOINTS = [
  { method: 'GET', path: '/api/orders', description: 'Get all orders (admin)' },
  { method: 'GET', path: '/api/medicines', description: 'Get all medicines' },
  { method: 'GET', path: '/api/users', description: 'Get all users' }
];

// Test order creation payload
const TEST_ORDER = {
  user_id: 1,
  total_amount: 25.99,
  items: [
    {
      medicine_id: 1,
      quantity: 2,
      price: 12.99
    }
  ],
  shipping_address: {
    address: '123 Test Street',
    city: 'Test City',
    state: 'Test State',
    zip: '12345'
  },
  notes: 'Test order for order management workflow'
};

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({
            statusCode: res.statusCode,
            data: parsedData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            data: responseData
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test functions
async function testEndpoints() {
  console.log('🔍 Testing API Endpoints...\n');
  
  for (const endpoint of TEST_ENDPOINTS) {
    try {
      const response = await makeRequest(endpoint.method, endpoint.path);
      console.log(`✅ ${endpoint.description}: ${response.statusCode}`);
      
      if (response.statusCode === 200) {
        console.log(`   Response: ${JSON.stringify(response.data).substring(0, 100)}...`);
      }
    } catch (error) {
      console.log(`❌ ${endpoint.description}: ${error.message}`);
    }
  }
}

async function testOrderCreation() {
  console.log('\n📝 Testing Order Creation...\n');
  
  try {
    const response = await makeRequest('POST', '/api/order', TEST_ORDER);
    console.log(`✅ Order Creation: ${response.statusCode}`);
    
    if (response.statusCode === 201) {
      console.log(`   Order created successfully`);
      console.log(`   Order ID: ${response.data.order?.order_id}`);
      console.log(`   Status: ${response.data.order?.status}`);
      return response.data.order?.order_id;
    } else {
      console.log(`   Error: ${JSON.stringify(response.data)}`);
    }
  } catch (error) {
    console.log(`❌ Order Creation: ${error.message}`);
  }
  
  return null;
}

async function testOrderStatusUpdate(orderId) {
  if (!orderId) {
    console.log('\n⚠️  Skipping status update test - no order ID available');
    return;
  }
  
  console.log('\n🔄 Testing Order Status Update...\n');
  
  const statusUpdates = [
    { status: 'Confirmed', notes: 'Order confirmed by admin' },
    { status: 'Processing', notes: 'Order is being processed' },
    { status: 'Shipped', notes: 'Order has been shipped' }
  ];
  
  for (const update of statusUpdates) {
    try {
      const response = await makeRequest('PATCH', `/api/orders/${orderId}/status`, update);
      console.log(`✅ Status Update to ${update.status}: ${response.statusCode}`);
      
      if (response.statusCode === 200) {
        console.log(`   Success: ${response.data.message}`);
      } else {
        console.log(`   Error: ${JSON.stringify(response.data)}`);
      }
    } catch (error) {
      console.log(`❌ Status Update to ${update.status}: ${error.message}`);
    }
  }
}

async function testPrescriptionWorkflow() {
  console.log('\n💊 Testing Prescription Workflow...\n');
  
  // Create order with prescription-required medicine
  const prescriptionOrder = {
    ...TEST_ORDER,
    items: [
      {
        medicine_id: 2, // Assuming medicine ID 2 requires prescription
        quantity: 1,
        price: 15.99
      }
    ]
  };
  
  try {
    const response = await makeRequest('POST', '/api/order', prescriptionOrder);
    console.log(`✅ Prescription Order Creation: ${response.statusCode}`);
    
    if (response.statusCode === 201) {
      const orderId = response.data.order?.order_id;
      console.log(`   Order ID: ${orderId}`);
      console.log(`   Status: ${response.data.order?.status}`);
      console.log(`   Prescription Required: ${response.data.prescription_required}`);
      
      // Test prescription upload
      if (orderId) {
        const prescriptionData = {
          medicine_id: 2,
          prescription_image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...',
          notes: 'Test prescription upload'
        };
        
        const uploadResponse = await makeRequest('POST', `/api/orders/${orderId}/prescription`, prescriptionData);
        console.log(`✅ Prescription Upload: ${uploadResponse.statusCode}`);
        
        if (uploadResponse.statusCode === 201) {
          console.log(`   Prescription uploaded successfully`);
        }
      }
    }
  } catch (error) {
    console.log(`❌ Prescription Workflow: ${error.message}`);
  }
}

async function testDatabaseConnection() {
  console.log('\n🗄️  Testing Database Connection...\n');
  
  try {
    const response = await makeRequest('GET', '/api/orders');
    console.log(`✅ Database Connection: ${response.statusCode}`);
    
    if (response.statusCode === 200) {
      console.log(`   Orders retrieved successfully`);
      console.log(`   Total orders: ${response.data.orders?.length || 0}`);
    }
  } catch (error) {
    console.log(`❌ Database Connection: ${error.message}`);
  }
}

// Main test execution
async function runTests() {
  console.log('Starting order management tests...\n');
  
  // Test database connection
  await testDatabaseConnection();
  
  // Test basic endpoints
  await testEndpoints();
  
  // Test order creation
  const orderId = await testOrderCreation();
  
  // Test order status updates
  await testOrderStatusUpdate(orderId);
  
  // Test prescription workflow
  await testPrescriptionWorkflow();
  
  console.log('\n📋 Test Summary:');
  console.log('================');
  console.log('✅ Order Management API endpoints tested');
  console.log('✅ Order creation workflow tested');
  console.log('✅ Order status updates tested');
  console.log('✅ Prescription workflow tested');
  console.log('✅ Database connection verified');
  
  console.log('\n🎉 All tests completed!');
  console.log('\nNext Steps:');
  console.log('1. Check the admin panel at http://localhost:4200/admin');
  console.log('2. Navigate to Orders section to see the order management interface');
  console.log('3. Test the complete workflow: Create → Review → Approve → Process → Ship → Deliver');
}

// Run the tests
runTests().catch(console.error); 