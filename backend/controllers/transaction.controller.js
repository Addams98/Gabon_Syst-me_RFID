// ============================================
// Transaction Controller
// Handles transaction history and summaries
// ============================================

// Import database
const db = require('../config/database');

// ============================================
// Get User Transactions
// ============================================
const getUserTransactions = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Get pagination parameters from query string
    const page = parseInt(req.query.page) || 1; // Current page (default: 1)
    const limit = parseInt(req.query.limit) || 20; // Items per page (default: 20)
    const offset = (page - 1) * limit; // Calculate offset for SQL query

    // Get optional filter parameters
    const transactionType = req.query.type; // Filter by transaction type
    const startDate = req.query.startDate; // Filter by start date
    const endDate = req.query.endDate; // Filter by end date

    // Build WHERE clause dynamically
    let whereClause = 'WHERE user_id = $1'; // Base WHERE clause
    const queryParams = [userId]; // Start with user ID
    let paramCount = 2; // Next parameter number

    // Add transaction type filter if provided
    if (transactionType) {
      whereClause += ` AND transaction_type = $${paramCount}`;
      queryParams.push(transactionType);
      paramCount++;
    }

    // Add date range filter if provided
    if (startDate) {
      whereClause += ` AND created_at >= $${paramCount}`;
      queryParams.push(startDate);
      paramCount++;
    }

    if (endDate) {
      whereClause += ` AND created_at <= $${paramCount}`;
      queryParams.push(endDate);
      paramCount++;
    }

    // Query for total count (for pagination)
    const countQuery = `SELECT COUNT(*) FROM transactions ${whereClause}`;
    const countResult = await db.query(countQuery, queryParams);
    const totalTransactions = parseInt(countResult.rows[0].count);

    // Query for transactions with pagination
    const dataQuery = `
      SELECT t.id, t.transaction_type, t.amount, t.balance_before, t.balance_after,
             t.payment_method, t.payment_reference, t.status, t.description, t.created_at,
             c.card_number
      FROM transactions t
      LEFT JOIN cards c ON t.card_id = c.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    queryParams.push(limit, offset);

    // Execute query
    const dataResult = await db.query(dataQuery, queryParams);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalTransactions / limit);

    // Return transactions with pagination info
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Transactions retrieved successfully', // Success message
      data: {
        transactions: dataResult.rows, // Array of transactions
        pagination: {
          currentPage: page, // Current page number
          totalPages: totalPages, // Total number of pages
          totalItems: totalTransactions, // Total number of transactions
          itemsPerPage: limit, // Number of items per page
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Card Transactions
// ============================================
const getCardTransactions = async (req, res, next) => {
  try {
    // Get card ID from route parameters
    const cardId = req.params.cardId;

    // Get user ID and role from authenticated request
    const userId = req.user.id;
    const userRole = req.user.role;

    // Verify card ownership or admin access
    const cardCheck = await db.query(
      'SELECT user_id FROM cards WHERE id = $1', // SQL query
      [cardId] // Card ID parameter
    );

    // Check if card exists
    if (cardCheck.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Card not found', // Error message
      });
    }

    // Check authorization
    if (userRole !== 'admin' && cardCheck.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to view this card\'s transactions', // Error message
      });
    }

    // Query transactions for this card
    const result = await db.query(
      `SELECT id, transaction_type, amount, balance_before, balance_after,
              payment_method, payment_reference, status, description, created_at
       FROM transactions
       WHERE card_id = $1
       ORDER BY created_at DESC`, // Most recent first
      [cardId] // Card ID parameter
    );

    // Return card transactions
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Card transactions retrieved successfully', // Success message
      data: {
        cardId: cardId, // Card ID
        transactions: result.rows, // Array of transactions
        count: result.rows.length, // Total number of transactions
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Transaction By ID
// ============================================
const getTransactionById = async (req, res, next) => {
  try {
    // Get transaction ID from route parameters
    const transactionId = req.params.transactionId;

    // Get user ID and role from authenticated request
    const userId = req.user.id;
    const userRole = req.user.role;

    // Query transaction details
    const result = await db.query(
      `SELECT t.id, t.card_id, t.user_id, t.transaction_type, t.amount,
              t.balance_before, t.balance_after, t.payment_method, t.payment_reference,
              t.status, t.description, t.created_at,
              c.card_number, u.first_name, u.last_name
       FROM transactions t
       LEFT JOIN cards c ON t.card_id = c.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE t.id = $1`, // SQL query
      [transactionId] // Transaction ID parameter
    );

    // Check if transaction exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'Transaction not found', // Error message
      });
    }

    // Get transaction data
    const transaction = result.rows[0];

    // Check authorization
    if (userRole !== 'admin' && transaction.user_id !== userId) {
      return res.status(403).json({
        success: false, // Request failed
        message: 'You do not have permission to view this transaction', // Error message
      });
    }

    // Return transaction details
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Transaction retrieved successfully', // Success message
      data: {
        transaction: {
          id: transaction.id, // Transaction ID
          cardId: transaction.card_id, // Card ID
          cardNumber: transaction.card_number, // Card number
          transactionType: transaction.transaction_type, // Transaction type
          amount: transaction.amount, // Amount
          balanceBefore: transaction.balance_before, // Balance before
          balanceAfter: transaction.balance_after, // Balance after
          paymentMethod: transaction.payment_method, // Payment method
          paymentReference: transaction.payment_reference, // Payment reference
          status: transaction.status, // Status
          description: transaction.description, // Description
          createdAt: transaction.created_at, // Creation timestamp
          user: {
            firstName: transaction.first_name, // User first name
            lastName: transaction.last_name, // User last name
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
// Get Weekly Summary
// ============================================
const getWeeklySummary = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Query weekly summary (last 7 days)
    const result = await db.query(
      `SELECT 
         DATE(created_at) as transaction_date,
         COUNT(*) as transaction_count,
         SUM(CASE WHEN transaction_type = 'recharge' THEN amount ELSE 0 END) as total_recharges,
         SUM(CASE WHEN transaction_type = 'fare_payment' THEN amount ELSE 0 END) as total_fare_payments,
         SUM(amount) as total_amount
       FROM transactions
       WHERE user_id = $1 
         AND created_at >= CURRENT_DATE - INTERVAL '7 days'
         AND status = 'completed'
       GROUP BY DATE(created_at)
       ORDER BY transaction_date DESC`, // SQL query
      [userId] // User ID parameter
    );

    // Calculate totals
    const totals = {
      transactionCount: 0, // Total number of transactions
      totalRecharges: 0, // Total recharge amount
      totalFarePayments: 0, // Total fare payment amount
      totalAmount: 0, // Total amount
    };

    // Sum up the totals
    result.rows.forEach(row => {
      totals.transactionCount += parseInt(row.transaction_count);
      totals.totalRecharges += parseFloat(row.total_recharges);
      totals.totalFarePayments += parseFloat(row.total_fare_payments);
      totals.totalAmount += parseFloat(row.total_amount);
    });

    // Return weekly summary
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Weekly summary retrieved successfully', // Success message
      data: {
        period: 'weekly', // Summary period
        dailyBreakdown: result.rows, // Daily breakdown
        totals: totals, // Summary totals
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Monthly Summary
// ============================================
const getMonthlySummary = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Query monthly summary (last 30 days)
    const result = await db.query(
      `SELECT 
         DATE(created_at) as transaction_date,
         COUNT(*) as transaction_count,
         SUM(CASE WHEN transaction_type = 'recharge' THEN amount ELSE 0 END) as total_recharges,
         SUM(CASE WHEN transaction_type = 'fare_payment' THEN amount ELSE 0 END) as total_fare_payments,
         SUM(amount) as total_amount
       FROM transactions
       WHERE user_id = $1 
         AND created_at >= CURRENT_DATE - INTERVAL '30 days'
         AND status = 'completed'
       GROUP BY DATE(created_at)
       ORDER BY transaction_date DESC`, // SQL query
      [userId] // User ID parameter
    );

    // Calculate totals
    const totals = {
      transactionCount: 0, // Total number of transactions
      totalRecharges: 0, // Total recharge amount
      totalFarePayments: 0, // Total fare payment amount
      totalAmount: 0, // Total amount
    };

    // Sum up the totals
    result.rows.forEach(row => {
      totals.transactionCount += parseInt(row.transaction_count);
      totals.totalRecharges += parseFloat(row.total_recharges);
      totals.totalFarePayments += parseFloat(row.total_fare_payments);
      totals.totalAmount += parseFloat(row.total_amount);
    });

    // Return monthly summary
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Monthly summary retrieved successfully', // Success message
      data: {
        period: 'monthly', // Summary period
        dailyBreakdown: result.rows, // Daily breakdown
        totals: totals, // Summary totals
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get Yearly Summary
// ============================================
const getYearlySummary = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Query yearly summary (last 365 days, grouped by month)
    const result = await db.query(
      `SELECT 
         TO_CHAR(created_at, 'YYYY-MM') as month,
         COUNT(*) as transaction_count,
         SUM(CASE WHEN transaction_type = 'recharge' THEN amount ELSE 0 END) as total_recharges,
         SUM(CASE WHEN transaction_type = 'fare_payment' THEN amount ELSE 0 END) as total_fare_payments,
         SUM(amount) as total_amount
       FROM transactions
       WHERE user_id = $1 
         AND created_at >= CURRENT_DATE - INTERVAL '365 days'
         AND status = 'completed'
       GROUP BY TO_CHAR(created_at, 'YYYY-MM')
       ORDER BY month DESC`, // SQL query
      [userId] // User ID parameter
    );

    // Calculate totals
    const totals = {
      transactionCount: 0, // Total number of transactions
      totalRecharges: 0, // Total recharge amount
      totalFarePayments: 0, // Total fare payment amount
      totalAmount: 0, // Total amount
    };

    // Sum up the totals
    result.rows.forEach(row => {
      totals.transactionCount += parseInt(row.transaction_count);
      totals.totalRecharges += parseFloat(row.total_recharges);
      totals.totalFarePayments += parseFloat(row.total_fare_payments);
      totals.totalAmount += parseFloat(row.total_amount);
    });

    // Return yearly summary
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Yearly summary retrieved successfully', // Success message
      data: {
        period: 'yearly', // Summary period
        monthlyBreakdown: result.rows, // Monthly breakdown
        totals: totals, // Summary totals
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Export controller functions
module.exports = {
  getUserTransactions, // Get user transactions
  getCardTransactions, // Get card transactions
  getTransactionById, // Get transaction by ID
  getWeeklySummary, // Get weekly summary
  getMonthlySummary, // Get monthly summary
  getYearlySummary, // Get yearly summary
};
