// ============================================
// Bus Routes
// Handles bus management and operations
// ============================================

// Import Express router
const express = require('express');
const router = express.Router();

// Import bus controller
const busController = require('../controllers/bus.controller');

// Import authentication middleware
const { verifyToken, authorize, checkAccountStatus } = require('../middleware/auth');

// Import validation middleware
const { validate, createBusSchema } = require('../middleware/validation');

// ============================================
// Protected Routes
// ============================================

/**
 * @route   POST /api/buses
 * @desc    Create a new bus
 * @access  Private (Admin)
 */
router.post(
  '/',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  validate(createBusSchema), // Validate bus data
  busController.createBus // Call create bus controller
);

/**
 * @route   GET /api/buses
 * @desc    Get all buses
 * @access  Private (Admin, Driver)
 */
router.get(
  '/',
  verifyToken, // Verify JWT token
  authorize('admin', 'driver'), // Admins and drivers
  busController.getAllBuses // Call get all buses controller
);

/**
 * @route   GET /api/buses/:busId
 * @desc    Get specific bus details
 * @access  Private (Admin, Driver)
 */
router.get(
  '/:busId',
  verifyToken, // Verify JWT token
  authorize('admin', 'driver'), // Admins and drivers
  busController.getBusById // Call get bus by ID controller
);

/**
 * @route   PUT /api/buses/:busId
 * @desc    Update bus details
 * @access  Private (Admin)
 */
router.put(
  '/:busId',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  busController.updateBus // Call update bus controller
);

/**
 * @route   DELETE /api/buses/:busId
 * @desc    Delete a bus
 * @access  Private (Admin)
 */
router.delete(
  '/:busId',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  busController.deleteBus // Call delete bus controller
);

/**
 * @route   POST /api/buses/:busId/assign-driver
 * @desc    Assign driver to bus
 * @access  Private (Admin)
 */
router.post(
  '/:busId/assign-driver',
  verifyToken, // Verify JWT token
  authorize('admin'), // Only admins
  busController.assignDriver // Call assign driver controller
);

/**
 * @route   GET /api/buses/:busId/current-trip
 * @desc    Get current trip information
 * @access  Private (Admin, Driver)
 */
router.get(
  '/:busId/current-trip',
  verifyToken, // Verify JWT token
  authorize('admin', 'driver'), // Admins and drivers
  busController.getCurrentTrip // Call get current trip controller
);

// Export the router
module.exports = router;
