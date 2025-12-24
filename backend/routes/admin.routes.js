// ============================================
// Admin Routes
// Handles admin dashboard and management
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import admin controller
const adminController = require('../controllers/admin.controller');

// Import authentication middleware
const { verifyToken, authorize } = require('../middleware/auth');

// ============================================
// Protected Routes (Admin Only)
// ============================================

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get(
  '/dashboard/stats',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getDashboardStats // Call get dashboard stats controller
);

/**
 * @route   GET /api/admin/approval-requests
 * @desc    Get all pending approval requests
 * @access  Private (Admin)
 */
router.get(
  '/approval-requests',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getApprovalRequests // Call get approval requests controller
);

/**
 * @route   POST /api/admin/approval-requests/:requestId/approve
 * @desc    Approve an approval request
 * @access  Private (Admin)
 */
router.post(
  '/approval-requests/:requestId/approve',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.approveRequest // Call approve request controller
);

/**
 * @route   POST /api/admin/approval-requests/:requestId/reject
 * @desc    Reject an approval request
 * @access  Private (Admin)
 */
router.post(
  '/approval-requests/:requestId/reject',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.rejectRequest // Call reject request controller
);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  Private (Admin)
 */
router.get(
  '/users',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getAllUsers // Call get all users controller
);

/**
 * @route   PUT /api/admin/users/:userId/status
 * @desc    Update user status
 * @access  Private (Admin)
 */
router.put(
  '/users/:userId/status',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.updateUserStatus // Call update user status controller
);

/**
 * @route   GET /api/admin/cards
 * @desc    Get all cards with filters
 * @access  Private (Admin)
 */
router.get(
  '/cards',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getAllCards // Call get all cards controller
);

/**
 * @route   GET /api/admin/transactions
 * @desc    Get all transactions with filters
 * @access  Private (Admin)
 */
router.get(
  '/transactions',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getAllTransactions // Call get all transactions controller
);

/**
 * @route   GET /api/admin/reports/revenue
 * @desc    Get revenue report (daily, weekly, monthly, yearly)
 * @access  Private (Admin)
 */
router.get(
  '/reports/revenue',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getRevenueReport // Call get revenue report controller
);

/**
 * @route   GET /api/admin/reports/users
 * @desc    Get user statistics report
 * @access  Private (Admin)
 */
router.get(
  '/reports/users',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getUserReport // Call get user report controller
);

/**
 * @route   GET /api/admin/reports/cards
 * @desc    Get card statistics report
 * @access  Private (Admin)
 */
router.get(
  '/reports/cards',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  adminController.getCardReport // Call get card report controller
);

// Export the router
module.exports = router;
