# Guest Cart Flow Test Documentation

## Test Scenario: Guest User Adds Products to Cart

### Prerequisites
1. Backend server running on port 3000
2. Angular frontend running on port 4200
3. Database connected and tables created

### Test Steps

#### 1. Guest User Adds Product to Cart
```bash
# Test adding product to cart as guest
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "medicine_id": 1,
    "quantity": 2
  }'
```

Expected Response:
```json
{
  "message": "Item added to cart"
}
```

#### 2. Verify Cart Items
```bash
# Check cart contents
curl -X GET http://localhost:3000/api/cart \
  -b cookies.txt
```

Expected Response:
```json
{
  "items": [
    {
      "cart_item_id": 1,
      "cart_id": "uuid-here",
      "medicine_id": 1,
      "quantity": 2,
      "price_at_addition": 180.00,
      "name": "Medicine Name",
      "current_price": 90.00,
      "stock": 50,
      "description": "Medicine description"
    }
  ],
  "cartId": "uuid-here",
  "subtotal": 180.00,
  "itemCount": 2,
  "isGuestCart": true
}
```

#### 3. Guest User Registers/Logs In
```bash
# Test signup with cart merging
curl -X POST http://localhost:3000/api/signup \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

Expected Response:
```json
{
  "message": "Signup successful"
}
```

#### 4. Verify Cart Merged After Login
```bash
# Check cart contents after login
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer access-token-here"
```

Expected Response:
```json
{
  "items": [
    {
      "cart_item_id": 2,
      "cart_id": "user-cart-id",
      "medicine_id": 1,
      "quantity": 2,
      "price_at_addition": 180.00,
      "name": "Medicine Name",
      "current_price": 90.00,
      "stock": 50,
      "description": "Medicine description"
    }
  ],
  "cartId": "user-cart-id",
  "subtotal": 180.00,
  "itemCount": 2,
  "isGuestCart": false
}
```

## Database Verification

### Check Carts Table
```sql
SELECT * FROM carts WHERE user_id IS NULL;
-- Should show guest carts with UUID cart_ids
```

### Check Cart Items Table
```sql
SELECT ci.*, m.name 
FROM cart_items ci 
JOIN medicines m ON ci.medicine_id = m.id 
WHERE ci.cart_id = 'guest-cart-uuid';
-- Should show items in guest cart
```

### After Login - Check User Cart
```sql
SELECT ci.*, m.name 
FROM cart_items ci 
JOIN medicines m ON ci.medicine_id = m.id 
JOIN carts c ON ci.cart_id = c.cart_id 
WHERE c.user_id = 'user-id';
-- Should show items merged to user cart
```

## Frontend Testing

1. Open browser to `http://localhost:4200`
2. Add products to cart without logging in
3. Verify cart shows guest cart notice
4. Click "Sign in" link
5. Complete registration/login
6. Verify cart items are preserved and guest notice is gone

## Expected Behavior

- ✅ Guest users can add products to cart
- ✅ Cart items are stored with UUID cart_id
- ✅ Cart displays guest cart notice
- ✅ After login, guest cart merges with user cart
- ✅ Guest cart cookie is cleared after merging
- ✅ Cart shows proper item count and totals
- ✅ Users can update quantities and remove items
- ✅ Checkout redirects guests to login 