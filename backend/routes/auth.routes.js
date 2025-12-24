// ============================================
// Authentication Routes
// Handles user registration, login, and password reset
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import authentication controller
const authController = require('../controllers/auth.controller');

// Import validation middleware
const { validate, registerSchema, loginSchema } = require('../middleware/validation');

// Import upload middleware
const { upload, handleMulterError } = require('../middleware/upload');

// ============================================
// Public Routes (No Authentication Required)
// ============================================

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user account
 * @access  Public
 */
router.post(
  '/register',
  upload.single('documentImage'), // Handle document image upload (single file with field name 'documentImage')
  handleMulterError, // Handle multer upload errors
  validate(registerSchema), // Validate registration data
  authController.register // Call register controller
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and get JWT token
 * @access  Public
 */
router.post(
  '/login',
  validate(loginSchema), // Validate login credentials
  authController.login // Call login controller
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset link
 * @access  Public
 */
router.post(
  '/forgot-password',
  authController.forgotPassword // Call forgot password controller
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/reset-password',
  authController.resetPassword // Call reset password controller
);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email address with token
 * @access  Public
 */
router.post(
  '/verify-email',
  authController.verifyEmail // Call verify email controller
);

// Export the router
module.exports = router;
