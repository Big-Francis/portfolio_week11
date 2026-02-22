require('dotenv').config();
const express = require('express');
const dotenv = require('dotenv');
const Joi = require('joi')
const connectDB = require('./src/config/db');
const productRoutes = require('./src/routes/productRoutes');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());        // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🛒 E-commerce Product Catalog API is running!',
    version: '1.0.0',
    endpoints: {
      products: '/api/products',
      singleProduct: '/api/products/:id',
    },
    queryExamples: {
      pagination: 'GET /api/products?page=1&limit=10',
      sorting: 'GET /api/products?sort=price',
      sortDescending: 'GET /api/products?sort=-price',
      search: 'GET /api/products?search=laptop', 
      filterByCategory: 'GET /api/products?category=Electronics',
      filterByStock: 'GET /api/products?inStock=true',
      priceRange: 'GET /api/products?minPrice=10&maxPrice=500',
      combined: 'GET /api/products?search=phone&category=Electronics&sort=price&page=1&limit=5',
    },
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/products', productRoutes);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);       // 404 for unknown routes
app.use(errorHandler);   // Global error handler

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
