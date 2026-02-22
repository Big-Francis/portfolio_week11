const express = require('express');
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const { validateProduct, validateProductUpdate } = require('../middleware/validate');

// GET /api/products        – List all products (with pagination, sort, search)
// POST /api/products       – Create a new product
router.route('/').get(getProducts).post(validateProduct, createProduct);

// GET /api/products/:id    – Get a single product
// PUT /api/products/:id    – Update a product
// DELETE /api/products/:id – Delete a product
router
  .route('/:id')
  .get(getProductById)
  .put(validateProductUpdate, updateProduct)
  .delete(deleteProduct);

module.exports = router;
