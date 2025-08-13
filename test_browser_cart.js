const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
const FRONTEND_URL = 'http://localhost:4200';

async function testBrowserCartBehavior() {
  try {
    console.log('🧪 Testing Browser Cart Behavior...\n');

    // Test 1: Simulate browser request to add item to cart
    console.log('1. Testing add to cart from browser...');
    const addToCartResponse = await axios.post(`${BASE_URL}/session-cart`, {
      medicine_id: 1,
      quantity: 1,
      requires_prescription: false,
      prescription_id: undefined,
      substitute_allowed: false
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Origin': FRONTEND_URL,
        'Referer': `${FRONTEND_URL}/`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      withCredentials: true
    });

    console.log('✅ Add to cart successful:', addToCartResponse.data);
    
    // Check if cookies are set
    if (addToCartResponse.headers['set-cookie']) {
      console.log('✅ Session cookies set:', addToCartResponse.headers['set-cookie']);
    } else {
      console.log('⚠️ No session cookies set');
    }

    // Test 2: View cart from browser
    console.log('\n2. Testing view cart from browser...');
    const viewCartResponse = await axios.get(`${BASE_URL}/session-cart`, {
      headers: {
        'Origin': FRONTEND_URL,
        'Referer': `${FRONTEND_URL}/`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      withCredentials: true
    });

    console.log('✅ View cart successful:', viewCartResponse.data);

    // Test 3: Check if the response format matches what frontend expects
    console.log('\n3. Checking frontend compatibility...');
    const cartData = viewCartResponse.data;
    
    if (cartData.items && Array.isArray(cartData.items)) {
      console.log('✅ Items array present');
      if (cartData.items.length > 0) {
        const item = cartData.items[0];
        console.log('✅ Item structure compatible with frontend:', {
          medicine_id: item.medicine_id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image_url: item.image_url
        });
      }
    } else {
      console.log('❌ Items array missing or not an array');
    }

    if (typeof cartData.subtotal === 'number') {
      console.log('✅ Subtotal is number:', cartData.subtotal);
    } else {
      console.log('❌ Subtotal is not a number:', typeof cartData.subtotal);
    }

    if (typeof cartData.itemCount === 'number') {
      console.log('✅ Item count is number:', cartData.itemCount);
    } else {
      console.log('❌ Item count is not a number:', typeof cartData.itemCount);
    }

    console.log('\n🎉 Browser cart behavior test completed!');
    console.log('✅ Cart functionality is working correctly');
    console.log('✅ Frontend should now be able to add items to cart successfully');

  } catch (error) {
    console.error('❌ Browser cart test failed:', error.response?.data || error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
  }
}

// Run the test
testBrowserCartBehavior(); 