// ============================================
// Bus Controller
// Handles bus management operations
// ============================================

// Import database
const db = require('../config/database');

// ============================================
// Create Bus
// ============================================
const createBus = async (req, res, next) => {
  try {
    // Extract bus details from request body
    const { busNumber, licensePlate, capacity, model, assignedRoute } = req.body;

    // Check if bus number already exists
    const existingBus = await db.query(
      'SELECT id FROM buses WHERE bus_number = $1 OR license_plate = $2', // SQL query
      [busNumber, licensePlate] // Parameters
    );

    // If bus exists, return error
    if (existingBus.rows.length > 0) {
      return res.status(409).json({
        success: false, // Request failed
        message: 'Bus with this number or license plate already exists', // Error message
      });
    }

    // Insert new bus into database
    const result = await db.query(
      `INSERT INTO buses (bus_number, license_plate, capacity, model, assigned_route, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, bus_number, license_plate, capacity, model, assigned_route, status, created_at`, // Return created bus
      [busNumber, licensePlate, capacity, model || null, assignedRoute || null, 'active']
    );

    // Get created bus
    const newBus = result.rows[0];

    // Return success response
    res.status(201).json({
      success: true, // Request succeeded
      message: 'Bus created successfully', // Success message
      data: {
        bus: newBus, // Created bus data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get All Buses
// ============================================
const getAllBuses = async (req, res, next) => {
  try {
    // Get optional filter parameters
    const status = req.query.status; // Filter by status

    // Build WHERE clause
    let whereClause = ''; // Base WHERE clause
    const queryParams = []; // Parameters array

    // Add status filter if provided
    if (status) {
      whereClause = 'WHERE status = $1';
      queryParams.push(status);
    }

    // Query all buses with driver information
    const result = await db.query(
      `SELECT b.id, b.bus_number, b.license_plate, b.capacity, b.model, 
              b.assigned_route, b.status, b.created_at, b.updated_at,
              d.id as driver_id, d.first_name as driver_first_name, 
              d.last_name as driver_last_name
       FROM buses b
       LEFT JOIN users d ON b.driver_id = d.id
       ${whereClause}
       ORDER BY b.bus_number ASC`, // SQL query
      queryParams // Parameters
    );

    // Return buses list
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Buses retrieved successfully', // Success message
      data: {
        buses: result.rows, // Array of buses
        count: result.rows.length, // Total number of buses
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Bus By ID
// ============================================
const getBusById = async (req, res, next) => {
  try {
    // Get bus ID from route parameters
    const busId = req.params.busId;

    // Query bus details
    const result = await db.query(
      `SELECT b.id, b.bus_number, b.license_plate, b.capacity, b.model, 
              b.assigned_route, b.status, b.created_at, b.updated_at,
              d.id as driver_id, d.first_name as driver_first_name, 
              d.last_name as driver_last_name, d.email as driver_email,
              d.phone_number as driver_phone
       FROM buses b
       LEFT JOIN users d ON b.driver_id = d.id
       WHERE b.id = $1`, // SQL query
      [busId] // Bus ID parameter
    );

    // Check if bus exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Bus not found', // Error message
      });
    }

    // Get bus data
    const bus = result.rows[0];

    // Return bus details
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Bus retrieved successfully', // Success message
      data: {
        bus: bus, // Bus data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Update Bus
// ============================================
const updateBus = async (req, res, next) => {
  try {
    // Get bus ID from route parameters
    const busId = req.params.busId;

    // Extract updatable fields from request body
    const { capacity, model, assignedRoute, status } = req.body;

    // Build update query dynamically
    const updates = []; // Array to store UPDATE clauses
    const values = []; // Array to store parameter values
    let paramCount = 1; // Parameter counter

    // Add capacity if provided
    if (capacity) {
      updates.push(`capacity = $${paramCount}`);
      values.push(capacity);
      paramCount++;
    }

    // Add model if provided
    if (model !== undefined) {
      updates.push(`model = $${paramCount}`);
      values.push(model);
      paramCount++;
    }

    // Add assigned_route if provided
    if (assignedRoute !== undefined) {
      updates.push(`assigned_route = $${paramCount}`);
      values.push(assignedRoute);
      paramCount++;
    }

    // Add status if provided
    if (status) {
      updates.push(`status = $${paramCount}`);
      values.push(status);
      paramCount++;
    }

    // If no fields to update, return error
    if (updates.length === 0) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'No fields to update', // Error message
      });
    }

    // Add updated_at timestamp
    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    // Add bus ID as last parameter
    values.push(busId);

    // Build and execute UPDATE query
    const query = `
      UPDATE buses 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, bus_number, capacity, model, assigned_route, status, updated_at
    `;

    // Execute query
    const result = await db.query(query, values);

    // Check if bus was found and updated
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Bus not found', // Error message
      });
    }

    // Get updated bus
    const updatedBus = result.rows[0];

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Bus updated successfully', // Success message
      data: {
        bus: updatedBus, // Updated bus data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Delete Bus
// ============================================
const deleteBus = async (req, res, next) => {
  try {
    // Get bus ID from route parameters
    const busId = req.params.busId;

    // Delete bus from database
    const result = await db.query(
      'DELETE FROM buses WHERE id = $1 RETURNING id', // SQL query
      [busId] // Bus ID parameter
    );

    // Check if bus was found and deleted
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Bus not found', // Error message
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Bus deleted successfully', // Success message
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Assign Driver to Bus
// ============================================
const assignDriver = async (req, res, next) => {
  try {
    // Get bus ID from route parameters
    const busId = req.params.busId;

    // Get driver ID from request body
    const { driverId } = req.body;

    // Validate driver ID provided
    if (!driverId) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Driver ID is required', // Error message
      });
    }

    // Verify driver exists and has driver role
    const driverCheck = await db.query(
      'SELECT id, role FROM users WHERE id = $1', // SQL query
      [driverId] // Driver ID parameter
    );

    // Check if driver exists
    if (driverCheck.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Driver not found', // Error message
      });
    }

    // Check if user has driver role
    if (driverCheck.rows[0].role !== 'driver') {
      return res.status(400).json({
        success: false, // Request failed
        message: 'User is not a driver', // Error message
      });
    }

    // Assign driver to bus
    const result = await db.query(
      `UPDATE buses 
       SET driver_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, bus_number, driver_id`, // SQL query
      [driverId, busId] // Parameters
    );

    // Check if bus was found and updated
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Bus not found', // Error message
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Driver assigned to bus successfully', // Success message
      data: {
        busId: busId, // Bus ID
        driverId: driverId, // Driver ID
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Current Trip
// ============================================
const getCurrentTrip = async (req, res, next) => {
  try {
    // Get bus ID from route parameters
    const busId = req.params.busId;

    // Query current trip (in_progress status)
    const result = await db.query(
      `SELECT id, bus_id, passenger_count, boarded_count, alighted_count,
              trip_start_time, route, fare_collected, current_location, status, created_at
       FROM bus_surveillance
       WHERE bus_id = $1 AND status = 'in_progress'
       ORDER BY created_at DESC
       LIMIT 1`, // Get most recent in-progress trip
      [busId] // Bus ID parameter
    );

    // Check if current trip exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'No active trip for this bus', // Error message
      });
    }

    // Get trip data
    const trip = result.rows[0];

    // Return trip details
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Current trip retrieved successfully', // Success message
      data: {
        trip: trip, // Trip data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Export controller functions
module.exports = {
  createBus, // Create new bus
  getAllBuses, // Get all buses
  getBusById, // Get bus by ID
  updateBus, // Update bus
  deleteBus, // Delete bus
  assignDriver, // Assign driver to bus
  getCurrentTrip, // Get current trip
};
