// Handle CastError (invalid MongoDB ObjectId)
const handleCastError = (err) => {
  return {
    statusCode: 400,
    message: `Invalid ID format: ${err.value}`,
  };
};

// Handle Mongoose duplicate key error
const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return {
    statusCode: 400,
    message: `A product with this ${field} already exists`,
  };
};

// Handle Mongoose validation errors
const handleValidationError = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return {
    statusCode: 400,
    message: 'Validation failed',
    errors: messages,
  };
};

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors;

  if (err.name === 'CastError') {
    ({ statusCode, message } = handleCastError(err));
  } else if (err.code === 11000) {
    ({ statusCode, message } = handleDuplicateKeyError(err));
  } else if (err.name === 'ValidationError') {
    ({ statusCode, message, errors } = handleValidationError(err));
  }

  const response = {
    success: false,
    message,
  };

  if (errors) response.errors = errors;

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

// 404 handler for unknown routes
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = { errorHandler, notFound };
