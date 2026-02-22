const Joi = require('joi');

const productSchema = Joi.object({
  name: Joi.string().trim().max(200).required().messages({
    'string.empty': 'Product name cannot be empty',
    'any.required': 'Product name is required',
  }),
  price: Joi.number().min(0).required().messages({
    'number.min': 'Price cannot be negative',
    'any.required': 'Price is required',
  }),
  description: Joi.string().trim().max(2000).optional().allow(''),
  category: Joi.string()
    .valid('Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Food & Beverage', 'Health & Beauty', 'Automotive', 'Other')
    .required()
    .messages({
      'any.only': 'Category must be one of: Electronics, Clothing, Books, Home & Garden, Sports, Toys, Food & Beverage, Health & Beauty, Automotive, Other',
      'any.required': 'Category is required',
    }),
  inStock: Joi.boolean().optional(),
});

const updateProductSchema = productSchema.fork(
  ['name', 'price', 'category'],
  (field) => field.optional()
);

// Middleware: validate create
const validateProduct = (req, res, next) => {
  const { error } = productSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const messages = error.details.map((d) => d.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: messages,
    });
  }
  next();
};

// Middleware: validate update (all fields optional)
const validateProductUpdate = (req, res, next) => {
  const { error } = updateProductSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const messages = error.details.map((d) => d.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: messages,
    });
  }
  next();
};

module.exports = { validateProduct, validateProductUpdate };
