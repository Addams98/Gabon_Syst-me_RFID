// ============================================
// Transaction Routes
// Handles transaction history and queries
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import transaction controller
const transactionController = require('../controllers/transaction.controller');

// Import authentication middleware
const { verifyToken, authorize, checkAccountStatus } = require('../middleware/auth');

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   GET /api/transactions/my-transactions
 * @desc    Get logged-in user's transaction history
 * @access  Private (Passenger)
 */
router.get(
  '/my-transactions',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getUserTransactions // Call get user transactions controller
);

/**
 * @route   GET /api/transactions/card/:cardId
 * @desc    Get transaction history for specific card
 * @access  Private (Passenger, Admin)
 */
router.get(
  '/card/:cardId',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getCardTransactions // Call get card transactions controller
);

/**
 * @route   GET /api/transactions/:transactionId
 * @desc    Get specific transaction details
 * @access  Private (Passenger, Admin)
 */
router.get(
  '/:transactionId',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getTransactionById // Call get transaction by ID controller
);

/**
 * @route   GET /api/transactions/summary/weekly
 * @desc    Get weekly transaction summary
 * @access  Private (Passenger)
 */
router.get(
  '/summary/weekly',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getWeeklySummary // Call get weekly summary controller
);

/**
 * @route   GET /api/transactions/summary/monthly
 * @desc    Get monthly transaction summary
 * @access  Private (Passenger)
 */
router.get(
  '/summary/monthly',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getMonthlySummary // Call get monthly summary controller
);

/**
 * @route   GET /api/transactions/summary/yearly
 * @desc    Get yearly transaction summary
 * @access  Private (Passenger)
 */
router.get(
  '/summary/yearly',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  transactionController.getYearlySummary // Call get yearly summary controller
);

// Export the router
module.exports = router;
