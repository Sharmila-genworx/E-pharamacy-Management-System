# Landing Page Backend Integration Guide

## Overview
This guide explains how to connect your Angular landing page with the Node.js backend for a complete e-pharmacy application.

## 🚀 Quick Start

### 1. Database Setup
First, set up the database with landing page tables:

```bash
# Navigate to backend directory
cd backend

# Run the landing page database setup
mysql -u root -p < setup_landing_tables.sql
```

### 2. Backend Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Start the backend server
node app.js
```

### 3. Frontend Setup
```bash
# Navigate to Angular project
cd e-pharama

# Install dependencies
npm install

# Start the development server
ng serve
```

## 📁 File Structure

### Backend Files Created:
- `backend/src/routes/landing.routes.js` - Landing page API routes
- `backend/src/controllers/landing.controller.js` - Landing page controller
- `backend/setup_landing_tables.sql` - Database setup script

### Frontend Files Created:
- `e-pharama/src/app/core/services/landing.service.ts` - Landing page service
- `test_landing_integration.js` - Integration test script

## 🔧 API Endpoints

### Landing Page APIs:
- `GET /api/landing/initialize` - Get all landing page data
- `GET /api/landing/stats` - Get landing page statistics
- `GET /api/landing/categories` - Get product categories
- `GET /api/landing/featured-products` - Get featured products
- `GET /api/landing/new-arrivals` - Get new arrivals
- `GET /api/landing/bestsellers` - Get bestsellers
- `GET /api/landing/special-offers` - Get special offers
- `GET /api/landing/essentials` - Get medical essentials
- `GET /api/landing/search?q=query` - Search products
- `GET /api/landing/recommendations` - Get product recommendations
- `POST /api/landing/interaction` - Track user interactions

## 🗄️ Database Schema

### New Tables:
```sql
-- Categories table
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(100) DEFAULT 'fas fa-pills',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User interactions table
CREATE TABLE user_interactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  interaction_type ENUM('view', 'click', 'search', 'add_to_cart'),
  product_id INT,
  category_id INT,
  search_query VARCHAR(255),
  page VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Updated Medicines Table:
```sql
ALTER TABLE medicines ADD COLUMN:
- is_featured BOOLEAN DEFAULT FALSE
- is_new_arrival BOOLEAN DEFAULT FALSE
- is_bestseller BOOLEAN DEFAULT FALSE
- is_essential BOOLEAN DEFAULT FALSE
- discount DECIMAL(5,2) DEFAULT 0
- original_price DECIMAL(10,2)
- category_id INT
- rating DECIMAL(3,2) DEFAULT 0
- reviews INT DEFAULT 0
- manufacturer VARCHAR(100)
- form VARCHAR(50)
- expiry_date DATE
```

## 🔄 Data Flow

### 1. Landing Page Load
```
Frontend → LandingService → Backend API → Database → Response
```

### 2. User Interaction
```
User Action → LandingService → Backend API → Database (Analytics)
```

### 3. Product Search
```
Search Query → LandingService → Backend API → Database → Filtered Results
```

## 🎯 Key Features

### 1. Dynamic Content Loading
- Products loaded from database
- Categories with product counts
- Real-time statistics
- Featured products, new arrivals, bestsellers

### 2. User Analytics
- Track user interactions
- Monitor search queries
- Analyze product views
- Measure conversion rates

### 3. Search Functionality
- Product search by name, description, category
- Category-based filtering
- Search result highlighting

### 4. Product Recommendations
- Based on user order history
- Personalized suggestions
- Trending products

## 🛠️ Implementation Details

### Frontend Service (LandingService)
```typescript
@Injectable({
  providedIn: 'root'
})
export class LandingService {
  // Observable streams for real-time updates
  public products$ = this.productsSubject.asObservable();
  public categories$ = this.categoriesSubject.asObservable();
  public stats$ = this.statsSubject.asObservable();

  // Initialize landing page with all data
  initializeLandingPage(): Observable<{
    products: Product[];
    categories: Category[];
    stats: LandingStats;
    featured: Product[];
    newArrivals: Product[];
    bestsellers: Product[];
    specialOffers: Product[];
    essentials: Product[];
  }>
}
```

### Backend Controller
```javascript
// Initialize landing page with all data
exports.initializeLandingPage = async (req, res) => {
  try {
    const [products, categories, stats, featured, newArrivals, bestsellers, specialOffers, essentials] = 
      await Promise.all([
        getProducts(),
        getCategories(),
        getLandingStats(),
        getFeaturedProducts(),
        getNewArrivals(),
        getBestsellers(),
        getSpecialOffers(),
        getMedicalEssentials()
      ]);

    res.json({
      success: true,
      products, categories, stats, featured, newArrivals, bestsellers, specialOffers, essentials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load landing page data' });
  }
};
```

## 🧪 Testing

### Run Integration Tests:
```bash
node test_landing_integration.js
```

### Manual Testing:
1. Start backend: `cd backend && node app.js`
2. Start frontend: `cd e-pharama && ng serve`
3. Visit: `http://localhost:4200`
4. Test features:
   - Product loading
   - Category navigation
   - Search functionality
   - Add to cart
   - User interactions

## 🔍 Troubleshooting

### Common Issues:

1. **Database Connection Failed**
   ```bash
   # Check MySQL service
   sudo service mysql status
   
   # Verify credentials in .env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=e_pharmacy
   ```

2. **Backend Not Starting**
   ```bash
   # Check dependencies
   npm install
   
   # Check port availability
   lsof -i :3000
   ```

3. **Frontend Build Errors**
   ```bash
   # Clear cache
   ng cache clean
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **API Endpoints Not Responding**
   ```bash
   # Check CORS configuration
   # Verify proxy settings in angular.json
   # Test endpoints directly
   curl http://localhost:3000/api/landing/stats
   ```

### Debug Mode:
```bash
# Backend with debug logging
DEBUG=* node app.js

# Frontend with detailed errors
ng serve --verbose
```

## 📊 Performance Optimization

### Backend:
- Database indexing on frequently queried columns
- Connection pooling
- Caching for static data
- Pagination for large datasets

### Frontend:
- Lazy loading of components
- Image optimization
- Service worker for caching
- CDN for static assets

## 🔐 Security Considerations

1. **Input Validation**
   - Sanitize search queries
   - Validate user interactions
   - Rate limiting on APIs

2. **Authentication**
   - JWT tokens for user sessions
   - Role-based access control
   - Secure cookie handling

3. **Data Protection**
   - Encrypt sensitive data
   - SQL injection prevention
   - XSS protection

## 🚀 Deployment

### Production Setup:
1. Set up production database
2. Configure environment variables
3. Build Angular application: `ng build --prod`
4. Deploy backend to server
5. Set up reverse proxy (nginx)
6. Configure SSL certificates

### Environment Variables:
```bash
# Production .env
NODE_ENV=production
PORT=3000
DB_HOST=production_db_host
DB_USER=production_user
DB_PASSWORD=production_password
DB_NAME=e_pharmacy_prod
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret
```

## 📈 Monitoring & Analytics

### Backend Monitoring:
- Request/response logging
- Error tracking
- Performance metrics
- Database query optimization

### Frontend Analytics:
- User interaction tracking
- Page load times
- Error reporting
- Conversion tracking

## 🎯 Next Steps

1. **Enhanced Features:**
   - Real-time notifications
   - Advanced search filters
   - Product recommendations
   - User reviews and ratings

2. **Performance Improvements:**
   - Implement caching
   - Optimize database queries
   - Add CDN for images
   - Enable compression

3. **Security Enhancements:**
   - Add rate limiting
   - Implement CSRF protection
   - Add input sanitization
   - Enable HTTPS

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review error logs
3. Test individual components
4. Verify database connectivity

---

**Happy Coding! 🚀** 