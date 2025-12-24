// ============================================
// Error Handler Middleware
// Centralized error handling for the application
// ============================================

// Custom error handler middleware
// This catches all errors thrown in the application
const errorHandler = (err, req, res, next) => {
  // Log the error for debugging (in production, use a proper logging service)
  console.error('Error occurred:', {
    message: err.message, // Error message
    stack: err.stack, // Stack trace for debugging
    url: req.originalUrl, // URL where error occurred
    method: req.method, // HTTP method
    ip: req.ip, // Client IP address
    timestamp: new Date().toISOString(), // When the error occurred
  });

  // Determine the status code
  // Use the error's status code if available, otherwise default to 500
  const statusCode = err.statusCode || err.status || 500;

  // Determine the error message
  // In production, hide detailed error messages for security
  const message = process.env.NODE_ENV === 'production' && statusCode === 500
    ? 'Internal Server Error' // Generic message in production
    : err.message; // Detailed message in development

  // Build the error response object
  const errorResponse = {
    success: false, // Indicate request failed
    error: {
      message: message, // Error message
      status: statusCode, // HTTP status code
    },
  };

  // Include stack trace only in development mode
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack; // Stack trace for debugging
  }

  // Include validation errors if present (from Joi or other validators)
  if (err.details) {
    errorResponse.error.details = err.details; // Validation error details
  }

  // Send the error response
  res.status(statusCode).json(errorResponse);
};

// Export the error handler middleware
module.exports = errorHandler;
