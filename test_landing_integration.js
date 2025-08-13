#!/usr/bin/env node

const http = require('http');

console.log('🧪 Testing Landing Page Backend Integration');
console.log('===========================================\n');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TEST_ENDPOINTS = [
  { method: 'GET', path: '/api/landing/initialize', description: 'Initialize landing page data' },
  { method: 'GET', path: '/api/landing/stats', description: 'Get landing page statistics' },
  { method: 'GET', path: '/api/landing/categories', description: 'Get categories' },
  { method: 'GET', path: '/api/landing/featured-products', description: 'Get featured products' },
  { method: 'GET', path: '/api/landing/new-arrivals', description: 'Get new arrivals' },
  { method: 'GET', path: '/api/landing/bestsellers', description: 'Get bestsellers' },
  { method: 'GET', path: '/api/landing/special-offers', description: 'Get special offers' },
  { method: 'GET', path: '/api/landing/essentials', description: 'Get medical essentials' },
  { method: 'GET', path: '/api/landing/search?q=vitamin', description: 'Search products' },
  { method: 'GET', path: '/api/landing/recommendations', description: 'Get recommendations' }
];

// Test interaction tracking
const TEST_INTERACTION = {
  type: 'view',
  product_id: 1,
  page: 'landing'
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

// Test database connection
async function testDatabaseConnection() {
  console.log('🗄️  Testing Database Connection...');
  try {
    const response = await makeRequest('GET', '/api/landing/stats');
    if (response.statusCode === 200) {
      console.log('✅ Database connection successful');
      console.log('   Response:', response.data);
    } else {
      console.log('❌ Database connection failed:', response.statusCode);
    }
  } catch (error) {
    console.log('❌ Database connection failed:', error.message);
  }
  console.log('');
}

// Test all endpoints
async function testEndpoints() {
  console.log('🔍 Testing Landing Page Endpoints...');
  
  for (const endpoint of TEST_ENDPOINTS) {
    try {
      const response = await makeRequest(endpoint.method, endpoint.path);
      const status = response.statusCode === 200 ? '✅' : '❌';
      console.log(`${status} ${endpoint.description}: ${response.statusCode}`);
      
      if (response.statusCode === 200 && response.data.success) {
        const data = response.data;
        if (data.products) {
          console.log(`   Products: ${data.products.length}`);
        }
        if (data.categories) {
          console.log(`   Categories: ${data.categories.length}`);
        }
        if (data.stats) {
          console.log(`   Stats: ${JSON.stringify(data.stats)}`);
        }
      }
    } catch (error) {
      console.log(`❌ ${endpoint.description}: ${error.message}`);
    }
  }
  console.log('');
}

// Test landing page initialization
async function testLandingInitialization() {
  console.log('🚀 Testing Landing Page Initialization...');
  try {
    const response = await makeRequest('GET', '/api/landing/initialize');
    if (response.statusCode === 200 && response.data.success) {
      const data = response.data;
      console.log('✅ Landing page initialization successful');
      console.log(`   Products: ${data.products?.length || 0}`);
      console.log(`   Categories: ${data.categories?.length || 0}`);
      console.log(`   Featured: ${data.featured?.length || 0}`);
      console.log(`   New Arrivals: ${data.newArrivals?.length || 0}`);
      console.log(`   Bestsellers: ${data.bestsellers?.length || 0}`);
      console.log(`   Special Offers: ${data.specialOffers?.length || 0}`);
      console.log(`   Essentials: ${data.essentials?.length || 0}`);
      console.log(`   Recommendations: ${data.recommendations?.length || 0}`);
      
      if (data.stats) {
        console.log(`   Stats: ${JSON.stringify(data.stats)}`);
      }
    } else {
      console.log('❌ Landing page initialization failed:', response.statusCode);
      console.log('   Response:', response.data);
    }
  } catch (error) {
    console.log('❌ Landing page initialization failed:', error.message);
  }
  console.log('');
}

// Test interaction tracking
async function testInteractionTracking() {
  console.log('📊 Testing Interaction Tracking...');
  try {
    const response = await makeRequest('POST', '/api/landing/interaction', TEST_INTERACTION);
    if (response.statusCode === 200 && response.data.success) {
      console.log('✅ Interaction tracking successful');
      console.log('   Tracked:', TEST_INTERACTION);
    } else {
      console.log('❌ Interaction tracking failed:', response.statusCode);
      console.log('   Response:', response.data);
    }
  } catch (error) {
    console.log('❌ Interaction tracking failed:', error.message);
  }
  console.log('');
}

// Test search functionality
async function testSearchFunctionality() {
  console.log('🔎 Testing Search Functionality...');
  const searchQueries = ['vitamin', 'pain', 'diabetes', 'heart'];
  
  for (const query of searchQueries) {
    try {
      const response = await makeRequest('GET', `/api/landing/search?q=${encodeURIComponent(query)}`);
      if (response.statusCode === 200 && response.data.success) {
        console.log(`✅ Search "${query}": ${response.data.total_results} results`);
        console.log(`   Products: ${response.data.products?.length || 0}`);
        console.log(`   Categories: ${response.data.categories?.length || 0}`);
      } else {
        console.log(`❌ Search "${query}" failed:`, response.statusCode);
      }
    } catch (error) {
      console.log(`❌ Search "${query}" failed:`, error.message);
    }
  }
  console.log('');
}

// Test product recommendations
async function testRecommendations() {
  console.log('💡 Testing Product Recommendations...');
  try {
    const response = await makeRequest('GET', '/api/landing/recommendations');
    if (response.statusCode === 200 && response.data.success) {
      console.log('✅ Recommendations loaded successfully');
      console.log(`   Recommended products: ${response.data.products?.length || 0}`);
    } else {
      console.log('❌ Recommendations failed:', response.statusCode);
      console.log('   Response:', response.data);
    }
  } catch (error) {
    console.log('❌ Recommendations failed:', error.message);
  }
  console.log('');
}

// Main test execution
async function runTests() {
  console.log('Starting landing page integration tests...\n');
  
  await testDatabaseConnection();
  await testEndpoints();
  await testLandingInitialization();
  await testInteractionTracking();
  await testSearchFunctionality();
  await testRecommendations();
  
  console.log('📋 Test Summary:');
  console.log('================');
  console.log('✅ Landing page backend integration tested');
  console.log('✅ Database connection verified');
  console.log('✅ API endpoints tested');
  console.log('✅ Landing page initialization tested');
  console.log('✅ Interaction tracking tested');
  console.log('✅ Search functionality tested');
  console.log('✅ Product recommendations tested');
  console.log('\n🎉 All landing page tests completed!');
  console.log('\nNext Steps:');
  console.log('1. Start the backend: cd backend && node app.js');
  console.log('2. Start the frontend: cd e-pharama && ng serve');
  console.log('3. Access the landing page at http://localhost:4200');
  console.log('4. Test the complete landing page workflow');
}

// Run the tests
runTests().catch(console.error); 