// ============================================
// Main Server Configuration
// Entry point for the backend application
// ============================================

// Import required dependencies
const express = require('express'); // Express framework for building REST APIs
const cors = require('cors'); // Enable Cross-Origin Resource Sharing
const helmet = require('helmet'); // Security middleware for HTTP headers
const morgan = require('morgan'); // HTTP request logger
const compression = require('compression'); // Gzip compression for responses
const rateLimit = require('express-rate-limit'); // Rate limiting to prevent abuse
const http = require('http'); // HTTP server
const socketIo = require('socket.io'); // WebSocket for real-time communication

// Import environment variables
require('dotenv').config();

// Import database configuration
const db = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const cardRoutes = require('./routes/card.routes');
const transactionRoutes = require('./routes/transaction.routes');
const adminRoutes = require('./routes/admin.routes');
const paymentRoutes = require('./routes/payment.routes');
const busRoutes = require('./routes/bus.routes');
const surveillanceRoutes = require('./routes/surveillance.routes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

// Initialize Express application
const app = express();

// Create HTTP server for Socket.io
const server = http.createServer(app);

// Initialize Socket.io for real-time features
const io = socketIo(server, {
  // CORS configuration for WebSocket
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || '*', // Allowed origins from environment
    methods: ['GET', 'POST'], // Allowed HTTP methods
  },
});

// Make io accessible to routes
app.set('io', io);

// ============================================
// Security Middleware
// ============================================

// Helmet helps secure Express apps by setting various HTTP headers
app.use(helmet());

// Configure CORS to allow requests from frontend applications
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*', // Allowed origins
  credentials: true, // Allow cookies to be sent
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], // Allowed HTTP methods
  allowedHeaders: ['Content-Type', 'Authorization'], // Allowed headers
}));

// Rate limiting to prevent abuse and DDoS attacks
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.', // Error message
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

// Apply rate limiter to all routes
app.use('/api/', limiter);

// ============================================
// General Middleware
// ============================================

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' })); // Limit payload size to prevent abuse

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compress all responses to reduce bandwidth
app.use(compression());

// HTTP request logging (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Colorful development logging
} else {
  app.use(morgan('combined')); // Standard Apache combined format for production
}

// Serve static files (uploaded documents, images)
app.use('/uploads', express.static('uploads'));

// ============================================
// Health Check Endpoint
// ============================================

// Simple endpoint to check if server is running
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK', // Server status
    timestamp: new Date().toISOString(), // Current timestamp
    uptime: process.uptime(), // Server uptime in seconds
  });
});

// Database health check endpoint
app.get('/health/db', async (req, res) => {
  try {
    // Try to query the database
    await db.query('SELECT NOW()');
    res.status(200).json({
      status: 'OK', // Database status
      message: 'Database connection is healthy', // Success message
    });
  } catch (error) {
    // Return error if database is not accessible
    res.status(503).json({
      status: 'ERROR', // Error status
      message: 'Database connection failed', // Error message
      error: error.message, // Error details
    });
  }
});

// ============================================
// API Routes
// ============================================

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Gabon Bus RFID System API', // Welcome message
    version: '1.0.0', // API version
    endpoints: {
      health: '/health', // Health check endpoint
      auth: '/api/auth', // Authentication endpoints
      users: '/api/users', // User management endpoints
      cards: '/api/cards', // Card management endpoints
      transactions: '/api/transactions', // Transaction endpoints
      payments: '/api/payments', // Payment processing endpoints
      admin: '/api/admin', // Admin panel endpoints
      buses: '/api/buses', // Bus management endpoints
      surveillance: '/api/surveillance', // Surveillance endpoints
    },
  });
});

// Mount route handlers
app.use('/api/auth', authRoutes); // Authentication routes (login, register)
app.use('/api/users', userRoutes); // User management routes
app.use('/api/cards', cardRoutes); // Card management routes
app.use('/api/transactions', transactionRoutes); // Transaction routes
app.use('/api/payments', paymentRoutes); // Payment processing routes
app.use('/api/admin', adminRoutes); // Admin routes
app.use('/api/buses', busRoutes); // Bus management routes
app.use('/api/surveillance', surveillanceRoutes); // Surveillance routes

// ============================================
// 404 Handler
// ============================================

// Handle requests to undefined routes
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found', // Error type
    message: `Cannot ${req.method} ${req.path}`, // Detailed message
    path: req.path, // Requested path
  });
});

// ============================================
// Error Handler Middleware
// ============================================

// Global error handler (must be last middleware)
app.use(errorHandler);

// ============================================
// Socket.io Real-Time Events
// ============================================

// Handle WebSocket connections for real-time features
io.on('connection', (socket) => {
  console.log(`✓ New WebSocket connection: ${socket.id}`);
  
  // Join a room for specific bus surveillance
  socket.on('join_bus', (busId) => {
    socket.join(`bus_${busId}`); // Join room for specific bus
    console.log(`Socket ${socket.id} joined bus room: bus_${busId}`);
  });
  
  // Leave a bus room
  socket.on('leave_bus', (busId) => {
    socket.leave(`bus_${busId}`); // Leave room for specific bus
    console.log(`Socket ${socket.id} left bus room: bus_${busId}`);
  });
  
  // Join admin dashboard room
  socket.on('join_admin', () => {
    socket.join('admin_dashboard'); // Join admin room for real-time stats
    console.log(`Socket ${socket.id} joined admin dashboard`);
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`✗ WebSocket disconnected: ${socket.id}`);
  });
});

// ============================================
// Server Startup
// ============================================

// Get port from environment or use default
const PORT = process.env.PORT || 5000;

// Start the server
server.listen(PORT, () => {
  console.log('===========================================');
  console.log(`🚀 Gabon Bus RFID System API`);
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
  console.log('===========================================');
});

// ============================================
// Graceful Shutdown
// ============================================

// Handle graceful shutdown on SIGTERM signal
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  // Close server and database connections
  server.close(async () => {
    console.log('HTTP server closed');
    await db.end(); // Close database pool
    console.log('Database pool closed');
    process.exit(0); // Exit process
  });
});

// Handle graceful shutdown on SIGINT signal (Ctrl+C)
process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  // Close server and database connections
  server.close(async () => {
    console.log('HTTP server closed');
    await db.end(); // Close database pool
    console.log('Database pool closed');
    process.exit(0); // Exit process
  });
});

// Export app and io for testing
module.exports = { app, io, server };
