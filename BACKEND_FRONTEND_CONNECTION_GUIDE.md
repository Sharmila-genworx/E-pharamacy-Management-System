# 🔗 E-Pharmacy Frontend-Backend Connection Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [API Integration](#api-integration)
5. [Database Setup](#database-setup)
6. [Testing Connection](#testing-connection)
7. [Troubleshooting](#troubleshooting)

---

## 🏗️ Project Overview

### Frontend (e-pharama)
- **Framework**: Angular 19.2.0
- **Port**: 4200 (http://localhost:4200)
- **Styling**: Tailwind CSS + Angular Material
- **Proxy**: Configured to forward `/api` requests to backend

### Backend (Node.js/Express)
- **Framework**: Express.js
- **Port**: 3000 (http://localhost:3000)
- **Database**: MySQL
- **Authentication**: JWT with refresh tokens

---

## 🚀 Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
Create `.env` file in backend directory:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=e_pharmacy

# Server Configuration
PORT=3000

# JWT Configuration
ACCESS_SECRET=your-super-secret-access-key-2024
REFRESH_SECRET=your-super-secret-refresh-key-2024
SESSION_SECRET=your-session-secret-key-2024

# CORS Configuration
FRONTEND_URL=http://localhost:4200
```

### 3. Database Setup
```bash
# Start MySQL service
# Import the database schema
mysql -u root -p < setup_database.sql
```

### 4. Start Backend Server
```bash
cd backend
npm start
# or
node app.js
```

---

## 🎨 Frontend Setup

### 1. Install Dependencies
```bash
cd e-pharama
npm install
```

### 2. Start Frontend Server
```bash
ng serve
# or
npm start
```

---

## 🔌 API Integration

### Authentication Endpoints

#### Login
```typescript
// POST /api/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Signup
```typescript
// POST /api/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Admin Login
```typescript
// POST /api/admin/login
{
  "email": "admin@epharmacy.com",
  "password": "password"
}
```

### Medicine Endpoints

#### Get All Medicines
```typescript
// GET /api/medicines
// Query params: search, page, limit
```

#### Get Medicine by ID
```typescript
// GET /api/medicines/:id
```

#### Add Medicine (Admin)
```typescript
// POST /api/medicines
{
  "name": "Medicine Name",
  "generic_name": "Generic Name",
  "dosage": "500mg",
  "category": "Pain Relief",
  "description": "Description",
  "price": 10.99,
  "stock": 100,
  "prescription_required": false,
  "manufacturer": "Pharma Corp"
}
```

### Order Endpoints

#### Create Order
```typescript
// POST /api/orders
{
  "items": [
    {
      "medicine_id": 1,
      "quantity": 2,
      "price": 10.99
    }
  ],
  "shipping_address": "Address details",
  "total_amount": 21.98
}
```

#### Get User Orders
```typescript
// GET /api/orders/user
```

---

## 🗄️ Database Schema

### Key Tables
1. **users** - User accounts and profiles
2. **medicines** - Product catalog
3. **orders** - Order management
4. **order_items** - Order line items
5. **carts** - Shopping cart
6. **cart_items** - Cart line items
7. **prescriptions** - Prescription uploads
8. **addresses** - User addresses
9. **jwt_tokens** - Refresh token storage

---

## 🧪 Testing Connection

### 1. Backend Health Check
```bash
curl http://localhost:3000/
# Should return: "Backend running!"
```

### 2. Database Connection
```bash
# Check if database is accessible
mysql -u root -p e_pharmacy -e "SELECT COUNT(*) FROM medicines;"
```

### 3. API Endpoint Test
```bash
# Test medicines API
curl http://localhost:3000/api/medicines
```

### 4. Frontend-Backend Communication
1. Open browser to `http://localhost:4200`
2. Navigate to login page
3. Try logging in with test credentials
4. Check browser network tab for API calls

---

## 🔧 Troubleshooting

### Common Issues

#### 1. CORS Errors
**Problem**: Frontend can't connect to backend
**Solution**: 
- Ensure backend CORS is configured correctly
- Check that frontend proxy is working
- Verify ports are correct (4200 frontend, 3000 backend)

#### 2. Database Connection Issues
**Problem**: Backend can't connect to MySQL
**Solution**:
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database `e_pharmacy` exists

#### 3. JWT Token Issues
**Problem**: Authentication not working
**Solution**:
- Check JWT secrets in `.env`
- Verify token expiration settings
- Ensure cookies are being set correctly

#### 4. API 404 Errors
**Problem**: API endpoints not found
**Solution**:
- Verify routes are properly configured in `app.js`
- Check that middleware is in correct order
- Ensure route files are properly imported

### Debug Commands

#### Backend Debug
```bash
# Check if backend is running
netstat -an | grep 3000

# Check backend logs
tail -f backend/logs/app.log

# Test database connection
node backend/test_simple.js
```

#### Frontend Debug
```bash
# Check if frontend is running
netstat -an | grep 4200

# Check Angular build
ng build --configuration development

# Check for TypeScript errors
ng build --watch
```

---

## 📱 API Service Integration

### Frontend Services Structure
```
src/app/services/
├── auth.service.ts      # Authentication
├── medicine.service.ts  # Medicine management
├── order.service.ts     # Order management
├── cart.service.ts      # Shopping cart
├── user.service.ts      # User profile
└── prescription.service.ts # Prescription uploads
```

### Service Usage Example
```typescript
// In your component
constructor(
  private authService: AuthService,
  private medicineService: MedicineService
) {}

// Login
this.authService.login(email, password).subscribe({
  next: (response) => {
    // Handle successful login
    this.router.navigate(['/dashboard']);
  },
  error: (error) => {
    // Handle login error
    console.error('Login failed:', error);
  }
});

// Get medicines
this.medicineService.getMedicines().subscribe({
  next: (medicines) => {
    this.medicines = medicines;
  },
  error: (error) => {
    console.error('Failed to fetch medicines:', error);
  }
});
```

---

## 🚀 Production Deployment

### Environment Variables
```env
# Production settings
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASSWORD=your-production-db-password
```

### Build Commands
```bash
# Frontend build
ng build --configuration production

# Backend start
NODE_ENV=production node app.js
```

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review browser console for frontend errors
3. Check backend logs for server errors
4. Verify database connectivity
5. Test API endpoints individually

---

## ✅ Checklist

- [ ] Backend server running on port 3000
- [ ] Frontend server running on port 4200
- [ ] Database connected and tables created
- [ ] Environment variables configured
- [ ] API endpoints responding correctly
- [ ] Authentication working
- [ ] CORS configured properly
- [ ] Proxy settings working
- [ ] All services integrated
- [ ] Error handling implemented 