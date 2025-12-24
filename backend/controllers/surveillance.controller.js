// ============================================
// Surveillance Controller
// Handles bus surveillance and passenger tracking
// ============================================

// Import database
const db = require('../config/database');

// ============================================
// Start Trip Surveillance
// ============================================
const startTrip = async (req, res, next) => {
  try {
    // Extract trip details from request body
    const { busId, route } = req.body;

    // Validate required fields
    if (!busId || !route) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Bus ID and route are required', // Error message
      });
    }

    // Check if bus exists
    const busCheck = await db.query(
      'SELECT id, bus_number FROM buses WHERE id = $1', // SQL query
      [busId] // Bus ID parameter
    );

    // If bus doesn't exist, return error
    if (busCheck.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Bus not found', // Error message
      });
    }

    // Check if there's already an active trip for this bus
    const activeTrip = await db.query(
      `SELECT id FROM bus_surveillance 
       WHERE bus_id = $1 AND status = 'in_progress'`, // SQL query
      [busId] // Bus ID parameter
    );

    // If active trip exists, return error
    if (activeTrip.rows.length > 0) {
      return res.status(409).json({
        success: false, // Request failed
        message: 'Bus already has an active trip. Please end the current trip first.', // Error message
      });
    }

    // Create new surveillance record
    const result = await db.query(
      `INSERT INTO bus_surveillance (
        bus_id, passenger_count, boarded_count, alighted_count,
        trip_start_time, route, fare_collected, status, scanned_cards
      ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, $5, $6, $7, $8)
      RETURNING id, bus_id, route, trip_start_time, status, created_at`, // Return created surveillance
      [busId, 0, 0, 0, route, 0, 'in_progress', JSON.stringify([])] // Initial values
    );

    // Get created surveillance record
    const newTrip = result.rows[0];

    // Emit real-time event via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`bus_${busId}`).emit('trip_started', {
        tripId: newTrip.id, // Trip ID
        busId: busId, // Bus ID
        route: route, // Route
        startTime: newTrip.trip_start_time, // Start time
      });
    }

    // Return success response
    res.status(201).json({
      success: true, // Request succeeded
      message: 'Trip surveillance started successfully', // Success message
      data: {
        trip: newTrip, // Trip data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// End Trip Surveillance
// ============================================
const endTrip = async (req, res, next) => {
  try {
    // Get trip ID from route parameters
    const tripId = req.params.tripId;

    // Update surveillance record
    const result = await db.query(
      `UPDATE bus_surveillance 
       SET status = 'completed', 
           trip_end_time = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND status = 'in_progress'
       RETURNING id, bus_id, passenger_count, fare_collected, trip_start_time, trip_end_time`, // Return updated surveillance
      [tripId] // Trip ID parameter
    );

    // Check if trip was found and ended
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Trip not found or already completed', // Error message
      });
    }

    // Get trip data
    const trip = result.rows[0];

    // Emit real-time event via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`bus_${trip.bus_id}`).emit('trip_ended', {
        tripId: trip.id, // Trip ID
        busId: trip.bus_id, // Bus ID
        passengerCount: trip.passenger_count, // Final passenger count
        fareCollected: trip.fare_collected, // Total fare collected
        duration: new Date(trip.trip_end_time) - new Date(trip.trip_start_time), // Trip duration
      });

      // Also notify admin dashboard
      io.to('admin_dashboard').emit('trip_completed', {
        tripId: trip.id, // Trip ID
        busId: trip.bus_id, // Bus ID
        fareCollected: trip.fare_collected, // Total fare collected
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Trip surveillance ended successfully', // Success message
      data: {
        trip: trip, // Trip data
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Scan Card (Passenger Boarding)
// ============================================
const scanCard = async (req, res, next) => {
  // Start database transaction
  const client = await db.getClient();

  try {
    // Begin transaction
    await client.query('BEGIN');

    // Get trip ID from route parameters
    const tripId = req.params.tripId;

    // Extract card details from request body
    const { cardNumber, fareAmount } = req.body;

    // Validate required fields
    if (!cardNumber || !fareAmount) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false, // Request failed
        message: 'Card number and fare amount are required', // Error message
      });
    }

    // Get card details and lock for update
    const cardResult = await client.query(
      `SELECT id, user_id, balance, status, is_blocked
       FROM cards 
       WHERE card_number = $1
       FOR UPDATE`, // Lock row for update
      [cardNumber] // Card number parameter
    );

    // Check if card exists
    if (cardResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get card data
    const card = cardResult.rows[0];

    // Check if card is active and not blocked
    if (card.status !== 'active' || card.is_blocked) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false, // Request failed
        message: 'Card is not active or is blocked', // Error message
      });
    }

    // Check if card has sufficient balance
    if (parseFloat(card.balance) < parseFloat(fareAmount)) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false, // Request failed
        message: 'Insufficient balance on card', // Error message
        currentBalance: card.balance, // Show current balance
        requiredFare: fareAmount, // Show required fare
      });
    }

    // Calculate new balance
    const newBalance = parseFloat(card.balance) - parseFloat(fareAmount);

    // Update card balance
    await client.query(
      `UPDATE cards 
       SET balance = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`, // SQL query
      [newBalance, card.id] // Parameters
    );

    // Get trip details
    const tripResult = await client.query(
      `SELECT id, bus_id, passenger_count, boarded_count, fare_collected, scanned_cards
       FROM bus_surveillance 
       WHERE id = $1
       FOR UPDATE`, // Lock row for update
      [tripId] // Trip ID parameter
    );

    // Check if trip exists
    if (tripResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false, // Request failed
        message: 'Trip not found', // Error message
      });
    }

    // Get trip data
    const trip = tripResult.rows[0];

    // Update scanned cards array
    const scannedCards = trip.scanned_cards || [];
    scannedCards.push({
      cardId: card.id, // Card ID
      cardNumber: cardNumber, // Card number
      fareAmount: fareAmount, // Fare amount
      timestamp: new Date().toISOString(), // Scan timestamp
    });

    // Update surveillance record
    await client.query(
      `UPDATE bus_surveillance 
       SET passenger_count = passenger_count + 1,
           boarded_count = boarded_count + 1,
           fare_collected = fare_collected + $1,
           scanned_cards = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`, // SQL query
      [fareAmount, JSON.stringify(scannedCards), tripId] // Parameters
    );

    // Create transaction record
    await client.query(
      `INSERT INTO transactions (
        card_id, user_id, transaction_type, amount, 
        balance_before, balance_after, status, bus_id, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`, // SQL query
      [
        card.id, // Card ID
        card.user_id, // User ID
        'fare_payment', // Transaction type
        fareAmount, // Amount
        card.balance, // Balance before
        newBalance, // Balance after
        'completed', // Status
        trip.bus_id, // Bus ID
        'Bus fare payment', // Description
      ]
    );

    // Commit transaction
    await client.query('COMMIT');

    // Emit real-time event via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`bus_${trip.bus_id}`).emit('card_scanned', {
        tripId: tripId, // Trip ID
        passengerCount: trip.passenger_count + 1, // Updated passenger count
        fareCollected: parseFloat(trip.fare_collected) + parseFloat(fareAmount), // Updated fare collected
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card scanned successfully. Passenger boarded.', // Success message
      data: {
        cardNumber: cardNumber, // Card number
        newBalance: newBalance, // New card balance
        fareAmount: fareAmount, // Fare amount charged
        currentPassengerCount: trip.passenger_count + 1, // Current passenger count
      },
    });
  } catch (error) {
    // Rollback transaction on error
    await client.query('ROLLBACK');
    // Pass error to error handler middleware
    next(error);
  } finally {
    // Release database client
    client.release();
  }
};

// ============================================
// Passenger Alighted
// ============================================
const passengerAlighted = async (req, res, next) => {
  try {
    // Get trip ID from route parameters
    const tripId = req.params.tripId;

    // Update surveillance record
    const result = await db.query(
      `UPDATE bus_surveillance 
       SET passenger_count = GREATEST(passenger_count - 1, 0),
           alighted_count = alighted_count + 1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND status = 'in_progress'
       RETURNING id, bus_id, passenger_count, alighted_count`, // Return updated surveillance
      [tripId] // Trip ID parameter
    );

    // Check if trip was found and updated
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Trip not found or already completed', // Error message
      });
    }

    // Get updated trip data
    const trip = result.rows[0];

    // Emit real-time event via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`bus_${trip.bus_id}`).emit('passenger_alighted', {
        tripId: tripId, // Trip ID
        passengerCount: trip.passenger_count, // Updated passenger count
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Passenger alighted recorded successfully', // Success message
      data: {
        tripId: tripId, // Trip ID
        currentPassengerCount: trip.passenger_count, // Current passenger count
        totalAlighted: trip.alighted_count, // Total passengers alighted
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Placeholder for remaining surveillance functions
const getTripDetails = async (req, res, next) => {
  try {
    const tripId = req.params.tripId;
    const result = await db.query(
      'SELECT * FROM bus_surveillance WHERE id = $1',
      [tripId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    res.status(200).json({ success: true, data: { trip: result.rows[0] } });
  } catch (error) {
    next(error);
  }
};

const getCurrentPassengerCount = async (req, res, next) => {
  try {
    const busId = req.params.busId;
    const result = await db.query(
      `SELECT passenger_count, bus_id FROM bus_surveillance 
       WHERE bus_id = $1 AND status = 'in_progress' ORDER BY created_at DESC LIMIT 1`,
      [busId]
    );
    const count = result.rows.length > 0 ? result.rows[0].passenger_count : 0;
    res.status(200).json({ success: true, data: { busId, passengerCount: count } });
  } catch (error) {
    next(error);
  }
};

const getBusSurveillanceHistory = async (req, res, next) => {
  try {
    const busId = req.params.busId;
    const result = await db.query(
      `SELECT * FROM bus_surveillance WHERE bus_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [busId]
    );
    res.status(200).json({ success: true, data: { trips: result.rows } });
  } catch (error) {
    next(error);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const tripId = req.params.tripId;
    const { location } = req.body;
    await db.query(
      'UPDATE bus_surveillance SET current_location = $1 WHERE id = $2',
      [location, tripId]
    );
    res.status(200).json({ success: true, message: 'Location updated' });
  } catch (error) {
    next(error);
  }
};

// Export controller functions
module.exports = {
  startTrip, // Start trip surveillance
  endTrip, // End trip surveillance
  scanCard, // Scan card (passenger boarding)
  passengerAlighted, // Record passenger alighting
  getTripDetails, // Get trip details
  getCurrentPassengerCount, // Get current passenger count
  getBusSurveillanceHistory, // Get surveillance history
  updateLocation, // Update bus location
};
