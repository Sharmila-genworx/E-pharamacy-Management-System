// Always load environment variables at the very top
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');

const { pool, testConnection } = require('./src/config/db');
const userRoutes = require('./src/routes/user.routes');
const medicineRoutes = require('./src/routes/medicine.routes');
const orderRoutes = require('./src/routes/order.routes');
const addressRoutes = require('./src/routes/address.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');
const reportsRoutes = require('./src/routes/reports.routes');
const directPurchaseRoutes = require('./src/routes/direct-purchase.routes');
const sessionCartRoutes = require('./src/routes/session-cart.routes');
const landingRoutes = require('./src/routes/landing.routes');
const paymentRoutes = require('./src/routes/payment.routes');
const cookieParser = require('cookie-parser');

const app = express();


app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Session configuration for session-based cart
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use('/api', userRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api', orderRoutes);
app.use('/api', addressRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', reportsRoutes);
app.use('/api', directPurchaseRoutes);
app.use('/api', sessionCartRoutes);
app.use('/api/landing', landingRoutes);
app.use('/api/payment', paymentRoutes);

app.get('/', (req, res) => res.send('Backend running!'));

// Global error handler (optional, for best practice)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
testConnection().then(() => {
  app.listen(PORT, (err) => {
    if (err) {
      console.error('Failed to start server:', err);
      process.exit(1);
    }
    console.log(`Server running on port ${PORT}`);
  });
});