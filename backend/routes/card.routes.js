// ============================================
// Card Routes
// Handles RFID card management
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import card controller
const cardController = require('../controllers/card.controller');

// Import authentication middleware
const { verifyToken, authorize, checkAccountStatus } = require('../middleware/auth');

// Import validation middleware
const { validate, rechargeSchema, reportLostCardSchema, renewCardSchema } = require('../middleware/validation');

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   POST /api/cards/request
 * @desc    Request a new RFID card
 * @access  Private (Passenger)
 */
router.post(
  '/request',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers can request cards
  checkAccountStatus, // Check if account is active
  cardController.requestCard // Call request card controller
);

/**
 * @route   GET /api/cards/my-cards
 * @desc    Get all cards belonging to logged-in user
 * @access  Private (Passenger)
 */
router.get(
  '/my-cards',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins can view
  checkAccountStatus, // Check if account is active
  cardController.getUserCards // Call get user cards controller
);

/**
 * @route   GET /api/cards/:cardId
 * @desc    Get specific card details
 * @access  Private (Passenger, Admin)
 */
router.get(
  '/:cardId',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins can view
  checkAccountStatus, // Check if account is active
  cardController.getCardDetails // Call get card details controller
);

/**
 * @route   POST /api/cards/:cardId/recharge
 * @desc    Recharge a card balance
 * @access  Private (Passenger)
 */
router.post(
  '/:cardId/recharge',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers can recharge
  checkAccountStatus, // Check if account is active
  validate(rechargeSchema), // Validate recharge data
  cardController.rechargeCard // Call recharge card controller
);

/**
 * @route   POST /api/cards/:cardId/report-lost
 * @desc    Report a card as lost or stolen
 * @access  Private (Passenger)
 */
router.post(
  '/:cardId/report-lost',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers can report
  checkAccountStatus, // Check if account is active
  validate(reportLostCardSchema), // Validate report data
  cardController.reportLostCard // Call report lost card controller
);

/**
 * @route   POST /api/cards/:cardId/block
 * @desc    Block a card (admin only)
 * @access  Private (Admin)
 */
router.post(
  '/:cardId/block',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins can block cards
  cardController.blockCard // Call block card controller
);

/**
 * @route   POST /api/cards/:cardId/unblock
 * @desc    Unblock a card (admin only)
 * @access  Private (Admin)
 */
router.post(
  '/:cardId/unblock',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins can unblock cards
  cardController.unblockCard // Call unblock card controller
);

/**
 * @route   POST /api/cards/renew
 * @desc    Request card renewal
 * @access  Private (Passenger)
 */
router.post(
  '/renew',
  verifyToken, // Verify JWT token
  authorize('passenger'), // Only passengers can request renewal
  checkAccountStatus, // Check if account is active
  validate(renewCardSchema), // Validate renewal data
  cardController.requestCardRenewal // Call request card renewal controller
);

/**
 * @route   GET /api/cards/:cardId/balance
 * @desc    Get card balance
 * @access  Private (Passenger, Admin)
 */
router.get(
  '/:cardId/balance',
  verifyToken, // Verify JWT token
  authorize('passenger', 'admin'), // Passengers and admins can view balance
  checkAccountStatus, // Check if account is active
  cardController.getCardBalance // Call get card balance controller
);

// Export the router
module.exports = router;
