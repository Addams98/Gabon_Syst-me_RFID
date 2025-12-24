// ============================================
// Authentication Middleware
// Verifies JWT tokens and protects routes
// ============================================

// Import jsonwebtoken for token verification
const jwt = require('jsonwebtoken');

// Import database for user lookups
const db = require('../config/database');

// ============================================
// Verify JWT Token Middleware
// Checks if request has a valid JWT token
// ============================================
const verifyToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    // Expected format: "Bearer <token>"
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'No token provided. Access denied.', // Error message
      });
    }

    // Extract the token from "Bearer <token>"
    const token = authHeader.split(' ')[1];

    // Check if token exists after splitting
    if (!token) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Invalid token format. Expected "Bearer <token>".', // Error message
      });
    }

    // Verify the token using the secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Token is valid, attach user info to request object
    req.user = {
      id: decoded.id, // User ID from token
      email: decoded.email, // User email from token
      role: decoded.role, // User role from token
    };

    // Proceed to next middleware or route handler
    next();
  } catch (error) {
    // Handle specific JWT errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Token has expired. Please login again.', // Error message
      });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Invalid token. Access denied.', // Error message
      });
    }

    // Handle other errors
    return res.status(500).json({
      success: false, // Request failed
      message: 'Failed to authenticate token.', // Error message
      error: error.message, // Error details
    });
  }
};

// ============================================
// Role-Based Authorization Middleware
// Checks if user has required role(s)
// ============================================
const authorize = (...allowedRoles) => {
  // Return a middleware function
  return (req, res, next) => {
    // Check if user exists in request (should be set by verifyToken)
    if (!req.user) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Unauthorized. Please login first.', // Error message
      });
    }

    // Check if user's role is in the allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'Forbidden. You do not have permission to access this resource.', // Error message
        requiredRoles: allowedRoles, // Show required roles
        userRole: req.user.role, // Show user's actual role
      });
    }

    // User has required role, proceed to next middleware
    next();
  };
};

// ============================================
// Check Account Status Middleware
// Verifies user account is active
// ============================================
const checkAccountStatus = async (req, res, next) => {
  try {
    // Query database to get user's current status
    const result = await db.query(
      'SELECT status FROM users WHERE id = $1', // SQL query
      [req.user.id] // User ID from token
    );

    // Check if user exists in database
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'User account not found.', // Error message
      });
    }

    // Get user's status
    const userStatus = result.rows[0].status;

    // Check if account is active
    if (userStatus !== 'active') {
      return res.status(403).json({
        success: false, // Request failed
        message: `Account is ${userStatus}. Please contact support.`, // Error message
        status: userStatus, // Current account status
      });
    }

    // Account is active, proceed
    next();
  } catch (error) {
    // Handle database errors
    return res.status(500).json({
      success: false, // Request failed
      message: 'Failed to verify account status.', // Error message
      error: error.message, // Error details
    });
  }
};

// ============================================
// Optional Authentication Middleware
// Decodes token if present, but doesn't require it
// ============================================
const optionalAuth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    // If no token, just continue without setting req.user
    if (!authHeader) {
      return next();
    }

    // Extract the token
    const token = authHeader.split(' ')[1];

    // If token exists, try to decode it
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Attach user info to request
      req.user = {
        id: decoded.id, // User ID
        email: decoded.email, // User email
        role: decoded.role, // User role
      };
    }

    // Continue regardless of token validity
    next();
  } catch (error) {
    // If token is invalid, just continue without user info
    // Don't throw an error since auth is optional
    next();
  }
};

// Export all authentication middleware functions
module.exports = {
  verifyToken, // Verify JWT token
  authorize, // Check user role
  checkAccountStatus, // Check if account is active
  optionalAuth, // Optional authentication
};
