// ============================================
// Card Controller
// Handles RFID card operations
// ============================================

// Import database
const db = require('../config/database');

// Import uuid for generating unique card numbers
const { v4: uuidv4 } = require('uuid');

// ============================================
// Request New Card
// ============================================
const requestCard = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Check if user already has a pending card request
    const existingRequest = await db.query(
      `SELECT id FROM approval_requests 
       WHERE user_id = $1 AND request_type = 'card_creation' AND status = 'pending'`, // SQL query
      [userId] // User ID parameter
    );

    // If pending request exists, return error
    if (existingRequest.rows.length > 0) {
      return res.status(409).json({
        success: false, // Request failed
        message: 'You already have a pending card creation request', // Error message
      });
    }

    // Generate unique card number (RFID format)
    // In production, this would be provided by the RFID card reader
    const cardNumber = `GA${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create new card with pending status
    const cardResult = await db.query(
      `INSERT INTO cards (card_number, user_id, balance, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, card_number, balance, status, created_at`, // Return created card
      [
        cardNumber, // Generated card number
        userId, // User ID
        0.00, // Initial balance
        'pending', // Status pending admin approval
      ]
    );

    // Get the created card
    const newCard = cardResult.rows[0];

    // Create approval request for card creation
    await db.query(
      `INSERT INTO approval_requests (user_id, request_type, request_data, status)
       VALUES ($1, $2, $3, $4)`, // SQL query
      [
        userId, // User ID
        'card_creation', // Request type
        JSON.stringify({
          cardId: newCard.id,
          cardNumber: newCard.card_number,
        }), // Request data
        'pending', // Status
      ]
    );

    // Return success response
    res.status(201).json({
      success: true, // Request succeeded
      message: 'Card creation request submitted. Awaiting admin approval.', // Success message
      data: {
        card: {
          id: newCard.id, // Card ID
          cardNumber: newCard.card_number, // Card number
          balance: newCard.balance, // Card balance
          status: newCard.status, // Card status
          createdAt: newCard.created_at, // Creation timestamp
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get User's Cards
// ============================================
const getUserCards = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Query database for user's cards
    const result = await db.query(
      `SELECT id, card_number, balance, status, is_blocked, 
              issued_at, expires_at, created_at, updated_at
       FROM cards 
       WHERE user_id = $1
       ORDER BY created_at DESC`, // Most recent first
      [userId] // User ID parameter
    );

    // Return cards list
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Cards retrieved successfully', // Success message
      data: {
        cards: result.rows, // Array of cards
        count: result.rows.length, // Total number of cards
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Card Details
// ============================================
const getCardDetails = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;
    
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get user role
    const userRole = req.user.role;

    // Query database for card details
    const result = await db.query(
      `SELECT c.id, c.card_number, c.balance, c.status, c.is_blocked,
              c.reported_lost_at, c.lost_reason, c.issued_at, c.expires_at,
              c.created_at, c.updated_at, c.user_id,
              u.first_name, u.last_name, u.email
       FROM cards c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`, // SQL query
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get card data
    const card = result.rows[0];

    // Check authorization: user can only view their own cards, unless they're admin
    if (userRole !== 'admin' && card.user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to view this card', // Error message
      });
    }

    // Return card details
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card details retrieved successfully', // Success message
      data: {
        card: {
          id: card.id, // Card ID
          cardNumber: card.card_number, // Card number
          balance: card.balance, // Card balance
          status: card.status, // Card status
          isBlocked: card.is_blocked, // Is card blocked
          reportedLostAt: card.reported_lost_at, // When reported lost
          lostReason: card.lost_reason, // Reason for loss
          issuedAt: card.issued_at, // Issue date
          expiresAt: card.expires_at, // Expiration date
          createdAt: card.created_at, // Creation timestamp
          updatedAt: card.updated_at, // Last update timestamp
          owner: {
            firstName: card.first_name, // Owner's first name
            lastName: card.last_name, // Owner's last name
            email: card.email, // Owner's email
          },
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Recharge Card
// ============================================
const rechargeCard = async (req, res, next) => {
  // Start database transaction
  const client = await db.getClient();
  
  try {
    // Begin transaction
    await client.query('BEGIN');

    // Get card ID from request
    const cardId = req.params.cardId;
    
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get recharge details from request body
    const { amount, paymentMethod, paymentReference } = req.body;

    // Get card details and lock the row for update
    const cardResult = await client.query(
      `SELECT id, user_id, balance, status, is_blocked
       FROM cards 
       WHERE id = $1
       FOR UPDATE`, // Lock row for update
      [cardId]
    );

    // Check if card exists
    if (cardResult.rows.length === 0) {
      await client.query('ROLLBACK'); // Rollback transaction
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get card data
    const card = cardResult.rows[0];

    // Check if user owns the card
    if (card.user_id !== userId) {
      await client.query('ROLLBACK'); // Rollback transaction
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to recharge this card', // Error message
      });
    }

    // Check if card is active
    if (card.status !== 'active') {
      await client.query('ROLLBACK'); // Rollback transaction
      return res.status(400).json({
        success: false, // Request failed
        message: `Card is ${card.status}. Only active cards can be recharged.`, // Error message
      });
    }

    // Check if card is blocked
    if (card.is_blocked) {
      await client.query('ROLLBACK'); // Rollback transaction
      return res.status(400).json({
        success: false, // Request failed
        message: 'Card is blocked. Cannot recharge.', // Error message
      });
    }

    // Calculate new balance
    const oldBalance = parseFloat(card.balance);
    const newBalance = oldBalance + parseFloat(amount);

    // Update card balance
    await client.query(
      `UPDATE cards 
       SET balance = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`, // SQL query
      [newBalance, cardId] // Parameters
    );

    // Create transaction record
    const transactionResult = await client.query(
      `INSERT INTO transactions (
        card_id, user_id, transaction_type, amount, 
        balance_before, balance_after, payment_method, 
        payment_reference, status, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, transaction_type, amount, balance_after, created_at`, // Return transaction data
      [
        cardId, // Card ID
        userId, // User ID
        'recharge', // Transaction type
        amount, // Amount
        oldBalance, // Balance before
        newBalance, // Balance after
        paymentMethod, // Payment method
        paymentReference || null, // Payment reference (optional)
        'completed', // Status
        `Card recharged via ${paymentMethod}`, // Description
      ]
    );

    // Get transaction data
    const transaction = transactionResult.rows[0];

    // Commit transaction
    await client.query('COMMIT');

    // Emit real-time event for admin dashboard
    const io = req.app.get('io');
    if (io) {
      io.to('admin_dashboard').emit('new_transaction', {
        type: 'recharge',
        amount: amount,
        timestamp: new Date(),
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card recharged successfully', // Success message
      data: {
        card: {
          id: cardId, // Card ID
          newBalance: newBalance, // Updated balance
        },
        transaction: {
          id: transaction.id, // Transaction ID
          type: transaction.transaction_type, // Transaction type
          amount: transaction.amount, // Amount
          balanceAfter: transaction.balance_after, // Balance after transaction
          createdAt: transaction.created_at, // Transaction timestamp
        },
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
// Report Lost Card
// ============================================
const reportLostCard = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;
    
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get reason from request body
    const { reason } = req.body;

    // Get card details
    const cardResult = await db.query(
      `SELECT id, user_id, status, is_blocked
       FROM cards 
       WHERE id = $1`, // SQL query
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (cardResult.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get card data
    const card = cardResult.rows[0];

    // Check if user owns the card
    if (card.user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to report this card', // Error message
      });
    }

    // Check if card is already reported as lost
    if (card.status === 'lost') {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Card is already reported as lost', // Error message
      });
    }

    // Update card status to lost and block it
    await db.query(
      `UPDATE cards 
       SET status = 'lost', 
           is_blocked = true, 
           reported_lost_at = CURRENT_TIMESTAMP,
           lost_reason = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`, // SQL query
      [reason, cardId] // Parameters
    );

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card reported as lost and blocked successfully', // Success message
      data: {
        cardId: cardId, // Card ID
        status: 'lost', // New status
        isBlocked: true, // Card is now blocked
        reportedAt: new Date(), // Report timestamp
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Block Card (Admin Only)
// ============================================
const blockCard = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;

    // Update card to blocked status
    const result = await db.query(
      `UPDATE cards 
       SET is_blocked = true, 
           status = 'blocked',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, card_number, status, is_blocked`, // Return updated card
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get updated card
    const card = result.rows[0];

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card blocked successfully', // Success message
      data: {
        card: {
          id: card.id, // Card ID
          cardNumber: card.card_number, // Card number
          status: card.status, // Card status
          isBlocked: card.is_blocked, // Is blocked
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Unblock Card (Admin Only)
// ============================================
const unblockCard = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;

    // Update card to unblocked status
    const result = await db.query(
      `UPDATE cards 
       SET is_blocked = false, 
           status = 'active',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, card_number, status, is_blocked`, // Return updated card
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get updated card
    const card = result.rows[0];

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card unblocked successfully', // Success message
      data: {
        card: {
          id: card.id, // Card ID
          cardNumber: card.card_number, // Card number
          status: card.status, // Card status
          isBlocked: card.is_blocked, // Is blocked
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Request Card Renewal
// ============================================
const requestCardRenewal = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get renewal details from request body
    const { oldCardId, reason } = req.body;

    // Verify old card belongs to user
    const oldCardResult = await db.query(
      `SELECT id, user_id, status, balance
       FROM cards 
       WHERE id = $1`, // SQL query
      [oldCardId] // Old card ID parameter
    );

    // Check if old card exists
    if (oldCardResult.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Old card not found', // Error message
      });
    }

    // Get old card data
    const oldCard = oldCardResult.rows[0];

    // Check if user owns the old card
    if (oldCard.user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to renew this card', // Error message
      });
    }

    // Check if there's already a pending renewal request
    const existingRenewal = await db.query(
      `SELECT id FROM card_renewals 
       WHERE old_card_id = $1 AND status = 'pending'`, // SQL query
      [oldCardId] // Old card ID
    );

    // If pending renewal exists, return error
    if (existingRenewal.rows.length > 0) {
      return res.status(409).json({
        success: false, // Request failed
        message: 'A renewal request for this card is already pending', // Error message
      });
    }

    // Generate new card number
    const newCardNumber = `GA${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create new card with pending status
    const newCardResult = await db.query(
      `INSERT INTO cards (card_number, user_id, balance, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, card_number`, // Return created card
      [
        newCardNumber, // New card number
        userId, // User ID
        oldCard.balance, // Transfer balance from old card
        'pending', // Status pending approval
      ]
    );

    // Get new card
    const newCard = newCardResult.rows[0];

    // Create renewal request
    await db.query(
      `INSERT INTO card_renewals (old_card_id, new_card_id, user_id, reason, status)
       VALUES ($1, $2, $3, $4, $5)`, // SQL query
      [
        oldCardId, // Old card ID
        newCard.id, // New card ID
        userId, // User ID
        reason, // Reason for renewal
        'pending', // Status
      ]
    );

    // Create approval request
    await db.query(
      `INSERT INTO approval_requests (user_id, request_type, request_data, status)
       VALUES ($1, $2, $3, $4)`, // SQL query
      [
        userId, // User ID
        'card_renewal', // Request type
        JSON.stringify({
          oldCardId: oldCardId,
          newCardId: newCard.id,
          newCardNumber: newCard.card_number,
          reason: reason,
        }), // Request data
        'pending', // Status
      ]
    );

    // Return success response
    res.status(201).json({
      success: true, // Request succeeded
      message: 'Card renewal request submitted. Awaiting admin approval.', // Success message
      data: {
        oldCardId: oldCardId, // Old card ID
        newCard: {
          id: newCard.id, // New card ID
          cardNumber: newCard.card_number, // New card number
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Card Balance
// ============================================
const getCardBalance = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;
    
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get user role
    const userRole = req.user.role;

    // Query database for card balance
    const result = await db.query(
      `SELECT id, user_id, card_number, balance, status, is_blocked
       FROM cards 
       WHERE id = $1`, // SQL query
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Get card data
    const card = result.rows[0];

    // Check authorization
    if (userRole !== 'admin' && card.user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to view this card balance', // Error message
      });
    }

    // Return card balance
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card balance retrieved successfully', // Success message
      data: {
        cardId: card.id, // Card ID
        cardNumber: card.card_number, // Card number
        balance: card.balance, // Card balance
        status: card.status, // Card status
        isBlocked: card.is_blocked, // Is blocked
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Export controller functions
module.exports = {
  requestCard, // Request new card
  getUserCards, // Get user's cards
  getCardDetails, // Get card details
  rechargeCard, // Recharge card
  reportLostCard, // Report card as lost
  blockCard, // Block card (admin)
  unblockCard, // Unblock card (admin)
  requestCardRenewal, // Request card renewal
  getCardBalance, // Get card balance
};
