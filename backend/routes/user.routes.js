// ============================================
// User Routes
// Handles user profile and account management
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import user controller
const userController = require('../controllers/user.controller');

// Import authentication middleware
const { verifyToken, authorize, checkAccountStatus } = require('../middleware/auth');

// Import upload middleware
const { upload, handleMulterError } = require('../middleware/upload');

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   GET /api/users/profile
 * @desc    Get logged-in user's profile
 * @access  Private
 */
router.get(
  '/profile',
  verifyToken, // Verify JWT token
  checkAccountStatus, // Check if account is active
  userController.getProfile // Call get profile controller
);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  '/profile',
  verifyToken, // Verify JWT token
  checkAccountStatus, // Check if account is active
  upload.single('profileImage'), // Handle profile image upload
  handleMulterError, // Handle upload errors
  userController.updateProfile // Call update profile controller
);

/**
 * @route   PUT /api/users/change-password
 * @desc    Change user password
 * @access  Private
 */
router.put(
  '/change-password',
  verifyToken, // Verify JWT token
  checkAccountStatus, // Check if account is active
  userController.changePassword // Call change password controller
);

/**
 * @route   GET /api/users/:userId
 * @desc    Get specific user details (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/:userId',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins can view other users
  userController.getUserById // Call get user by ID controller
);

/**
 * @route   DELETE /api/users/account
 * @desc    Delete user account
 * @access  Private
 */
router.delete(
  '/account',
  verifyToken, // Verify JWT token
  checkAccountStatus, // Check if account is active
  userController.deleteAccount // Call delete account controller
);

// Export the router
module.exports = router;
