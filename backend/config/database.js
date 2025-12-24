// ============================================
// Database Configuration Module
// Manages PostgreSQL connection and pool
// ============================================

// Import the PostgreSQL client library
const { Pool } = require('pg');

// Import dotenv to load environment variables from .env file
require('dotenv').config();

// Create a new PostgreSQL connection pool
// Connection pooling allows multiple simultaneous database connections
// which improves performance and resource management
const pool = new Pool({
  // Connection string from environment variable
  // Format: postgresql://username:password@host:port/database
  connectionString: process.env.DATABASE_URL,
  
  // Maximum number of clients in the pool
  // Limits concurrent database connections
  max: 20,
  
  // Number of milliseconds to wait before timing out when connecting
  connectionTimeoutMillis: 10000,
  
  // Number of milliseconds a client must sit idle before being removed
  idleTimeoutMillis: 30000,
});

// Test database connection on startup
// This ensures the database is accessible before the server starts
pool.on('connect', () => {
  console.log('✓ Connected to PostgreSQL database');
});

// Handle database connection errors
// Log errors to help with debugging
pool.on('error', (err) => {
  console.error('✗ Unexpected database error:', err);
  // In production, you might want to implement reconnection logic here
});

// Export the pool for use throughout the application
module.exports = {
  // Query method for executing SQL queries
  // This is the main method used throughout the application
  query: (text, params) => pool.query(text, params),
  
  // Get a client from the pool
  // Used for transactions that require multiple queries
  getClient: () => pool.connect(),
  
  // End all connections in the pool
  // Called when shutting down the application gracefully
  end: () => pool.end(),
  
  // Direct access to the pool
  // For advanced use cases
  pool,
};
