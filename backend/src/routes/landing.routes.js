const express = require('express');
const router = express.Router();
const landingController = require('../controllers/landing.controller');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

// Landing page initialization - get all data in one request
router.get('/initialize', optionalAuth, landingController.initializeLandingPage);

// Get landing page statistics
router.get('/stats', landingController.getLandingStats);

// Get categories
router.get('/categories', landingController.getCategories);

// Get featured products
router.get('/featured-products', landingController.getFeaturedProducts);

// Get new arrivals
router.get('/new-arrivals', landingController.getNewArrivals);

// Get bestsellers
router.get('/bestsellers', landingController.getBestsellers);

// Get special offers
router.get('/special-offers', landingController.getSpecialOffers);

// Get medical essentials
router.get('/essentials', landingController.getMedicalEssentials);

// Search products
router.get('/search', landingController.searchProducts);

// Get product recommendations
router.get('/recommendations', optionalAuth, landingController.getRecommendations);

// Track user interactions (analytics)
router.post('/interaction', optionalAuth, landingController.trackInteraction);

module.exports = router; 