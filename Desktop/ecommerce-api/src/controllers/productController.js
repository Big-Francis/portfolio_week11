const Product = require('../models/Product');

// ─── CREATE ──────────────────────────────────────────────────────────────────
// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── READ ALL (with Pagination, Sorting, Search, Filtering) ──────────────────
// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort,
      search,
      name,
      category,
      inStock,
      minPrice,
      maxPrice,
    } = req.query;

    // --- Build query filter ---
    const filter = {};

    // Text search (searches across name + description via text index)
    const searchTerm = search || name;
    if (searchTerm) {
      filter.$text = { $search: searchTerm };
    }

    // Filter by category (case-insensitive)
    if (category) {
      filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    // Filter by stock status
    if (inStock !== undefined) {
      filter.inStock = inStock === 'true';
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    // --- Build sort options ---
    let sortOptions = {};
    if (sort) {
      // Support: sort=price (asc), sort=-price (desc), sort=name, sort=-createdAt
      const sortFields = sort.split(',').map((field) => field.trim());
      sortFields.forEach((field) => {
        if (field.startsWith('-')) {
          sortOptions[field.slice(1)] = -1;
        } else {
          sortOptions[field] = 1;
        }
      });
    } else if (searchTerm) {
      // When doing text search, sort by relevance score by default
      sortOptions = { score: { $meta: 'textScore' } };
    } else {
      // Default sort: newest first
      sortOptions = { createdAt: -1 };
    }

    // --- Pagination ---
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // --- Execute query ---
    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .select(searchTerm ? { score: { $meta: 'textScore' } } : {}),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNum);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        totalProducts,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── READ ONE ─────────────────────────────────────────────────────────────────
// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id: ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────
// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,          // Return the updated document
        runValidators: true, // Run schema validators on update
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id: ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────
// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id: ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
