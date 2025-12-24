// ============================================
// Payment Routes
// Handles payment processing integrations
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import payment controller
const paymentController = require('../controllers/payment.controller');

// Import authentication middleware
const { verifyToken, authorize, checkAccountStatus } = require('../middleware/auth');

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   POST /api/payments/airtel-money/initiate
 * @desc    Initiate AirtelMoney payment
 * @access  Private (Passenger)
 */
router.post(
  '/airtel-money/initiate',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers
  checkAccountStatus, // Check if account is active
  paymentController.initiateAirtelMoney // Call initiate AirtelMoney controller
);

/**
 * @route   POST /api/payments/mobile-money/initiate
 * @desc    Initiate MobileMoney payment
 * @access  Private (Passenger)
 */
router.post(
  '/mobile-money/initiate',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers
  checkAccountStatus, // Check if account is active
  paymentController.initiateMobileMoney // Call initiate MobileMoney controller
);

/**
 * @route   POST /api/payments/bank-transfer/initiate
 * @desc    Initiate bank transfer payment
 * @access  Private (Passenger)
 */
router.post(
  '/bank-transfer/initiate',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers
  checkAccountStatus, // Check if account is active
  paymentController.initiateBankTransfer // Call initiate bank transfer controller
);

/**
 * @route   POST /api/payments/callback/airtel-money
 * @desc    AirtelMoney payment callback (webhook)
 * @access  Public (called by payment gateway)
 */
router.post(
  '/callback/airtel-money',
  paymentController.airtelMoneyCallback // Call AirtelMoney callback controller
);

/**
 * @route   POST /api/payments/callback/mobile-money
 * @desc    MobileMoney payment callback (webhook)
 * @access  Public (called by payment gateway)
 */
router.post(
  '/callback/mobile-money',
  paymentController.mobileMoneyCallback // Call MobileMoney callback controller
);

/**
 * @route   POST /api/payments/callback/bank-transfer
 * @desc    Bank transfer payment callback (webhook)
 * @access  Public (called by payment gateway)
 */
router.post(
  '/callback/bank-transfer',
  paymentController.bankTransferCallback // Call bank transfer callback controller
);

/**
 * @route   GET /api/payments/status/:paymentReference
 * @desc    Check payment status
 * @access  Private (Passenger)
 */
router.get(
  '/status/:paymentReference',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins
  checkAccountStatus, // Check if account is active
  paymentController.checkPaymentStatus // Call check payment status controller
);

// Export the router
module.exports = router;
