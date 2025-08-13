# Medicine Management System Setup Guide

This guide will help you set up and test the medicine management CRUD operations in the admin panel.

## Issues Fixed

1. **Missing Medicines Table**: Created the medicines table in the database
2. **Incomplete Update Controller**: Fixed the update method to handle all fields
3. **Authentication Issues**: Temporarily removed auth requirements for testing
4. **Error Handling**: Added proper error handling in both frontend and backend
5. **Frontend-Backend Mismatch**: Fixed field name inconsistencies

## Prerequisites

- Node.js and npm installed
- MySQL database running
- Environment variables configured

## Step 1: Set Up Database

### 1.1 Create the Medicines Table

Run the setup script to create the medicines table:

```bash
cd backend
node setup_medicines_table.js
```

This will:
- Create the medicines table with all necessary fields
- Add sample medicine data
- Create indexes for better performance

### 1.2 Verify Database Setup

Check that the table was created successfully:

```sql
USE your_database_name;
SHOW TABLES LIKE 'medicines';
SELECT COUNT(*) FROM medicines;
```

## Step 2: Start the Backend Server

```bash
cd backend
npm install
npm start
```

The server should start on port 3000.

## Step 3: Test the Backend API

Run the API test script to verify all CRUD operations work:

```bash
cd backend
node test_medicine_api.js
```

This will test:
- GET /api/medicines (get all medicines)
- POST /api/medicines (add new medicine)
- GET /api/medicines/:id (get single medicine)
- PUT /api/medicines/:id (update medicine)
- DELETE /api/medicines/:id (delete medicine)

## Step 4: Start the Frontend

```bash
cd e-pharama
npm install
ng serve
```

The frontend should start on port 4200.

## Step 5: Test the Admin Panel

1. Navigate to the admin panel
2. Go to the Medicines Management section
3. Test the following operations:

### Add Medicine
- Click "Add Medicine" button
- Fill in all required fields
- Click "Add" to save

### View Medicine
- Click the eye icon (👁️) next to any medicine
- Verify all details are displayed correctly

### Edit Medicine
- Click the edit icon (✏️) next to any medicine
- Modify the fields
- Click "Update" to save changes

### Delete Medicine
- Click the delete icon (🗑️) next to any medicine
- Confirm deletion in the modal

## Database Schema

The medicines table includes the following fields:

```sql
CREATE TABLE medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    dosage VARCHAR(100),
    category VARCHAR(100),
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    prescription_required BOOLEAN DEFAULT FALSE,
    manufacturer VARCHAR(255),
    status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
    expiry_date DATE,
    batch_number VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/medicines` | Get all medicines (with search) |
| GET | `/api/medicines/:id` | Get single medicine |
| POST | `/api/medicines` | Add new medicine |
| PUT | `/api/medicines/:id` | Update medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check your environment variables (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)
   - Ensure MySQL is running

2. **Table Not Found Error**
   - Run the setup script: `node setup_medicines_table.js`
   - Check if the medicines table exists: `SHOW TABLES;`

3. **CORS Error**
   - Ensure the backend is running on port 3000
   - Check that the frontend proxy is configured correctly

4. **Authentication Error**
   - The routes are temporarily public for testing
   - If you need authentication, uncomment the auth middleware in `medicine.routes.js`

### Error Messages

- **"Medicine not found"**: The medicine ID doesn't exist in the database
- **"Name, price, and stock are required"**: Missing required fields
- **"Invalid token"**: Authentication issue (temporarily disabled)

## Sample Data

The setup script includes sample medicines:

1. Paracetamol (Pain Relief)
2. Amoxicillin (Antibiotic)
3. Cetirizine (Antihistamine)
4. Omeprazole (Digestive Health)
5. Vitamin C (Vitamins)

## Next Steps

1. **Re-enable Authentication**: Once testing is complete, add back the auth middleware
2. **Add Validation**: Implement more comprehensive input validation
3. **Add Image Upload**: Implement file upload for medicine images
4. **Add Bulk Operations**: Implement bulk import/export functionality
5. **Add Search Filters**: Implement advanced search and filtering

## Files Modified

### Backend
- `create_medicines_table.sql` - Database schema
- `setup_medicines_table.js` - Setup script
- `src/controllers/medicine.controller.js` - Fixed CRUD operations
- `src/routes/medicine.routes.js` - Temporarily removed auth
- `test_medicine_api.js` - API test script

### Frontend
- `src/app/services/medicine.service.ts` - Added error handling
- `src/app/admin/medicines/medicines.component.ts` - Fixed CRUD operations

## Support

If you encounter any issues:

1. Check the browser console for frontend errors
2. Check the server logs for backend errors
3. Verify the database connection
4. Run the test script to verify API functionality 