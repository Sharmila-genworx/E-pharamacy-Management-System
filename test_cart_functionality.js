const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let sessionCookie = '';

async function testCartFunctionality() {
  try {
    console.log('🧪 Testing Cart Functionality...\n');

    // Test 1: Add item to cart
    console.log('1. Testing add to cart...');
    const addToCartResponse = await axios.post(`${BASE_URL}/session-cart`, {
      medicine_id: 1,
      quantity: 2
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      withCredentials: true
    });

    console.log('✅ Add to cart successful:', addToCartResponse.data);
    sessionCookie = addToCartResponse.headers['set-cookie'];

    // Test 2: View cart
    console.log('\n2. Testing view cart...');
    const viewCartResponse = await axios.get(`${BASE_URL}/session-cart`, {
      withCredentials: true,
      headers: {
        Cookie: sessionCookie
      }
    });

    console.log('✅ View cart successful:', viewCartResponse.data);

    // Test 3: Update cart item
    console.log('\n3. Testing update cart item...');
    const updateCartResponse = await axios.put(`${BASE_URL}/session-cart/1`, {
      quantity: 3
    }, {
      withCredentials: true,
      headers: {
        Cookie: sessionCookie
      }
    });

    console.log('✅ Update cart successful:', updateCartResponse.data);

    // Test 4: View cart again
    console.log('\n4. Testing view cart after update...');
    const viewCartAfterUpdate = await axios.get(`${BASE_URL}/session-cart`, {
      withCredentials: true,
      headers: {
        Cookie: sessionCookie
      }
    });

    console.log('✅ View cart after update successful:', viewCartAfterUpdate.data);

    // Test 5: Remove item from cart
    console.log('\n5. Testing remove from cart...');
    const removeCartResponse = await axios.delete(`${BASE_URL}/session-cart/1`, {
      withCredentials: true,
      headers: {
        Cookie: sessionCookie
      }
    });

    console.log('✅ Remove from cart successful:', removeCartResponse.data);

    // Test 6: View cart after removal
    console.log('\n6. Testing view cart after removal...');
    const viewCartAfterRemoval = await axios.get(`${BASE_URL}/session-cart`, {
      withCredentials: true,
      headers: {
        Cookie: sessionCookie
      }
    });

    console.log('✅ View cart after removal successful:', viewCartAfterRemoval.data);

    console.log('\n🎉 All cart functionality tests passed!');

  } catch (error) {
    console.error('❌ Cart functionality test failed:', error.response?.data || error.message);
  }
}

// Run the test
testCartFunctionality(); 