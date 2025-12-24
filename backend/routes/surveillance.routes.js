// ============================================
// Surveillance Routes
// Handles bus surveillance and passenger tracking
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import surveillance controller
const surveillanceController = require('../controllers/surveillance.controller');

// Import authentication middleware
const { verifyToken, authorize } = require('../middleware/auth');

// ============================================
// Protected Routes
// ============================================

/**
 * @route   POST /api/surveillance/trip/start
 * @desc    Start a new bus trip surveillance
 * @access  Private (Driver, Admin)
 */
router.post(
  '/trip/start',
  verifyToken, // Verify JWT token
  authorize('driver', 'admin'), // Drivers and admins
  surveillanceController.startTrip // Call start trip controller
);

/**
 * @route   POST /api/surveillance/trip/:tripId/end
 * @desc    End a bus trip surveillance
 * @access  Private (Driver, Admin)
 */
router.post(
  '/trip/:tripId/end',
  verifyToken, // Verify JWT token
  authorize('driver', 'admin'), // Drivers and admins
  surveillanceController.endTrip // Call end trip controller
);

/**
 * @route   POST /api/surveillance/trip/:tripId/scan-card
 * @desc    Record card scan (passenger boarding)
 * @access  Private (Driver, Admin)
 */
router.post(
  '/trip/:tripId/scan-card',
  verifyToken, // Verify JWT token
  authorize('driver', 'admin'), // Drivers and admins
  surveillanceController.scanCard // Call scan card controller
);

/**
 * @route   POST /api/surveillance/trip/:tripId/passenger-alighted
 * @desc    Record passenger alighting
 * @access  Private (Driver, Admin)
 */
router.post(
  '/trip/:tripId/passenger-alighted',
  verifyToken, // Verify JWT token
  authorize('driver', 'admin'), // Drivers and admins
  surveillanceController.passengerAlighted // Call passenger alighted controller
);

/**
 * @route   GET /api/surveillance/trip/:tripId
 * @desc    Get trip surveillance details
 * @access  Private (Admin, Driver)
 */
router.get(
  '/trip/:tripId',
  verifyToken, // Verify JWT token
  authorize('admin', 'driver'), // Admins and drivers
  surveillanceController.getTripDetails // Call get trip details controller
);

/**
 * @route   GET /api/surveillance/bus/:busId/current
 * @desc    Get current passenger count for bus
 * @access  Private (Admin, Driver)
 */
router.get(
  '/bus/:busId/current',
  verifyToken, // Verify JWT token
  authorize('admin', 'driver'), // Admins and drivers
  surveillanceController.getCurrentPassengerCount // Call get current passenger count controller
);

/**
 * @route   GET /api/surveillance/bus/:busId/history
 * @desc    Get surveillance history for bus
 * @access  Private (Admin)
 */
router.get(
  '/bus/:busId/history',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  surveillanceController.getBusSurveillanceHistory // Call get bus surveillance history controller
);

/**
 * @route   POST /api/surveillance/trip/:tripId/update-location
 * @desc    Update bus current location
 * @access  Private (Driver, Admin)
 */
router.post(
  '/trip/:tripId/update-location',
  verifyToken, // Verify JWT token
  authorize('driver', 'admin'), // Drivers and admins
  surveillanceController.updateLocation // Call update location controller
);

// Export the router
module.exports = router;
