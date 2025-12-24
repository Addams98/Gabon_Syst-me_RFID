// ============================================
// Admin Controller
// Handles admin dashboard and management operations
// ============================================

// Import database
const db = require('../config/database');

// ============================================
// Get Dashboard Statistics
// ============================================
const getDashboardStats = async (req, res, next) => {
  try {
    // Get time period from query (default: today)
    const period = req.query.period || 'today'; // today, week, month, year

    // Query total users
    const usersResult = await db.query(
      `SELECT 
         COUNT(*) as total_users,
         COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
         COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_users
       FROM users WHERE role = 'passenger'` // SQL query for user stats
    );

    // Query total cards
    const cardsResult = await db.query(
      `SELECT 
         COUNT(*) as total_cards,
         COUNT(CASE WHEN status = 'active' THEN 1 END) as active_cards,
         COUNT(CASE WHEN status = 'blocked' THEN 1 END) as blocked_cards,
         SUM(balance) as total_balance
       FROM cards` // SQL query for card stats
    );

    // Query transaction stats based on period
    let dateFilter = '';
    if (period === 'today') {
      dateFilter = `created_at >= CURRENT_DATE`; // Today's transactions
    } else if (period === 'week') {
      dateFilter = `created_at >= CURRENT_DATE - INTERVAL '7 days'`; // Last 7 days
    } else if (period === 'month') {
      dateFilter = `created_at >= CURRENT_DATE - INTERVAL '30 days'`; // Last 30 days
    } else if (period === 'year') {
      dateFilter = `created_at >= CURRENT_DATE - INTERVAL '365 days'`; // Last 365 days
    }

    // Query transaction stats
    const transactionsResult = await db.query(
      `SELECT 
         COUNT(*) as total_transactions,
         SUM(CASE WHEN transaction_type = 'recharge' THEN amount ELSE 0 END) as total_recharges,
         SUM(CASE WHEN transaction_type = 'fare_payment' THEN amount ELSE 0 END) as total_fare_payments,
         SUM(amount) as total_revenue
       FROM transactions 
       WHERE status = 'completed' AND ${dateFilter}` // SQL query for transaction stats
    );

    // Query pending approvals
    const approvalsResult = await db.query(
      `SELECT COUNT(*) as pending_approvals FROM approval_requests WHERE status = 'pending'` // SQL query
    );

    // Return dashboard statistics
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Dashboard statistics retrieved successfully', // Success message
      data: {
        period: period, // Time period
        users: usersResult.rows[0], // User statistics
        cards: cardsResult.rows[0], // Card statistics
        transactions: transactionsResult.rows[0], // Transaction statistics
        pendingApprovals: parseInt(approvalsResult.rows[0].pending_approvals), // Pending approvals count
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Approval Requests
// ============================================
const getApprovalRequests = async (req, res, next) => {
  try {
    // Get filter parameters from query
    const status = req.query.status || 'pending'; // Filter by status (pending, approved, rejected)
    const type = req.query.type; // Filter by request type

    // Build WHERE clause
    let whereClause = `WHERE status = $1`; // Base WHERE clause
    const queryParams = [status]; // Start with status parameter
    let paramCount = 2; // Next parameter number

    // Add type filter if provided
    if (type) {
      whereClause += ` AND request_type = $${paramCount}`;
      queryParams.push(type);
      paramCount++;
    }

    // Query approval requests
    const result = await db.query(
      `SELECT ar.id, ar.user_id, ar.request_type, ar.request_data, ar.status,
              ar.reviewed_by, ar.reviewed_at, ar.review_notes, ar.created_at,
              u.first_name, u.last_name, u.email
       FROM approval_requests ar
       JOIN users u ON ar.user_id = u.id
       ${whereClause}
       ORDER BY ar.created_at DESC`, // Most recent first
      queryParams // Parameters
    );

    // Return approval requests
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Approval requests retrieved successfully', // Success message
      data: {
        requests: result.rows, // Array of approval requests
        count: result.rows.length, // Total number of requests
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Approve Request
// ============================================
const approveRequest = async (req, res, next) => {
  // Start database transaction
  const client = await db.getClient();

  try {
    // Begin transaction
    await client.query('BEGIN');

    // Get request ID from route parameters
    const requestId = req.params.requestId;

    // Get admin ID from authenticated request
    const adminId = req.user.id;

    // Get review notes from request body
    const { notes } = req.body;

    // Get approval request details
    const requestResult = await client.query(
      `SELECT id, user_id, request_type, request_data, status
       FROM approval_requests 
       WHERE id = $1 FOR UPDATE`, // Lock row for update
      [requestId]
    );

    // Check if request exists
    if (requestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false, // Request failed
        message: 'Approval request not found', // Error message
      });
    }

    // Get request data
    const request = requestResult.rows[0];

    // Check if request is still pending
    if (request.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false, // Request failed
        message: `Request is already ${request.status}`, // Error message
      });
    }

    // Process approval based on request type
    if (request.request_type === 'account_registration') {
      // Approve user account
      await client.query(
        `UPDATE users SET status = 'active' WHERE id = $1`, // SQL query
        [request.user_id]
      );
    } else if (request.request_type === 'card_creation') {
      // Approve card creation
      const requestData = request.request_data;
      await client.query(
        `UPDATE cards 
         SET status = 'active', issued_at = CURRENT_TIMESTAMP
         WHERE id = $1`, // SQL query
        [requestData.cardId]
      );
    } else if (request.request_type === 'card_renewal') {
      // Approve card renewal
      const requestData = request.request_data;
      await client.query(
        `UPDATE cards SET status = 'active', issued_at = CURRENT_TIMESTAMP WHERE id = $1`, // Activate new card
        [requestData.newCardId]
      );
      await client.query(
        `UPDATE cards SET status = 'replaced' WHERE id = $1`, // Mark old card as replaced
        [requestData.oldCardId]
      );
      await client.query(
        `UPDATE card_renewals SET status = 'completed' WHERE new_card_id = $1`, // Update renewal status
        [requestData.newCardId]
      );
    }

    // Update approval request
    await client.query(
      `UPDATE approval_requests 
       SET status = 'approved', 
           reviewed_by = $1, 
           reviewed_at = CURRENT_TIMESTAMP,
           review_notes = $2
       WHERE id = $3`, // SQL query
      [adminId, notes || null, requestId]
    );

    // Commit transaction
    await client.query('COMMIT');

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Request approved successfully', // Success message
      data: {
        requestId: requestId, // Request ID
        status: 'approved', // New status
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
// Reject Request
// ============================================
const rejectRequest = async (req, res, next) => {
  try {
    // Get request ID from route parameters
    const requestId = req.params.requestId;

    // Get admin ID from authenticated request
    const adminId = req.user.id;

    // Get rejection reason from request body
    const { reason } = req.body;

    // Validate reason provided
    if (!reason) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Rejection reason is required', // Error message
      });
    }

    // Update approval request
    const result = await db.query(
      `UPDATE approval_requests 
       SET status = 'rejected', 
           reviewed_by = $1, 
           reviewed_at = CURRENT_TIMESTAMP,
           review_notes = $2
       WHERE id = $3 AND status = 'pending'
       RETURNING id`, // SQL query
      [adminId, reason, requestId]
    );

    // Check if request was found and updated
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Approval request not found or already processed', // Error message
      });
    }

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Request rejected successfully', // Success message
      data: {
        requestId: requestId, // Request ID
        status: 'rejected', // New status
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Placeholder functions for other admin operations
// These follow similar patterns to the above functions

const getAllUsers = async (req, res, next) => {
  try {
    // Query all users with optional filters
    const result = await db.query(
      `SELECT id, email, first_name, last_name, role, status, created_at 
       FROM users ORDER BY created_at DESC`
    );
    res.status(200).json({ success: true, data: { users: result.rows } });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;
    await db.query('UPDATE users SET status = $1 WHERE id = $2', [status, userId]);
    res.status(200).json({ success: true, message: 'User status updated' });
  } catch (error) {
    next(error);
  }
};

const getAllCards = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.first_name, u.last_name 
       FROM cards c JOIN users u ON c.user_id = u.id 
       ORDER BY c.created_at DESC`
    );
    res.status(200).json({ success: true, data: { cards: result.rows } });
  } catch (error) {
    next(error);
  }
};

const getAllTransactions = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT t.*, c.card_number, u.first_name, u.last_name 
       FROM transactions t 
       JOIN cards c ON t.card_id = c.id 
       JOIN users u ON t.user_id = u.id 
       ORDER BY t.created_at DESC LIMIT 100`
    );
    res.status(200).json({ success: true, data: { transactions: result.rows } });
  } catch (error) {
    next(error);
  }
};

const getRevenueReport = async (req, res, next) => {
  try {
    const { period } = req.query; // daily, weekly, monthly, yearly
    // Query revenue data based on period
    res.status(200).json({ success: true, data: { revenue: [] } });
  } catch (error) {
    next(error);
  }
};

const getUserReport = async (req, res, next) => {
  try {
    // Query user statistics
    res.status(200).json({ success: true, data: { report: {} } });
  } catch (error) {
    next(error);
  }
};

const getCardReport = async (req, res, next) => {
  try {
    // Query card statistics
    res.status(200).json({ success: true, data: { report: {} } });
  } catch (error) {
    next(error);
  }
};

// Export controller functions
module.exports = {
  getDashboardStats, // Get dashboard statistics
  getApprovalRequests, // Get approval requests
  approveRequest, // Approve request
  rejectRequest, // Reject request
  getAllUsers, // Get all users
  updateUserStatus, // Update user status
  getAllCards, // Get all cards
  getAllTransactions, // Get all transactions
  getRevenueReport, // Get revenue report
  getUserReport, // Get user report
  getCardReport, // Get card report
};
