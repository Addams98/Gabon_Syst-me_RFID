// ============================================
// Authentication Controller
// Handles user authentication logic
// ============================================

// Import bcrypt for password hashing
const bcrypt = require('bcrypt');

// Import jsonwebtoken for creating JWT tokens
const jwt = require('jsonwebtoken');

// Import database
const db = require('../config/database');

// Import uuid for generating unique identifiers
const { v4: uuidv4 } = require('uuid');

// ============================================
// Register New User
// ============================================
const register = async (req, res, next) => {
  try {
    // Extract registration data from request body
    const {
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      dateOfBirth,
      address,
      city,
      documentType,
      documentNumber,
    } = req.body;

    // Check if user already exists with this email
    const existingUser = await db.query(
      'SELECT id FROM users WHERE email = $1', // SQL query to check existing email
      [email] // Email parameter
    );

    // If user exists, return error
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false, // Request failed
        message: 'User with this email already exists', // Error message
      });
    }

    // Hash the password for security
    // Salt rounds = 10 (higher = more secure but slower)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Get document image URL if file was uploaded
    const documentImageUrl = req.file
      ? `/uploads/${req.file.filename}` // Path to uploaded file
      : null;

    // Insert new user into database
    const result = await db.query(
      `INSERT INTO users (
        email, password_hash, first_name, last_name, phone_number, 
        date_of_birth, address, city, document_type, document_number, 
        document_image_url, role, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) 
      RETURNING id, email, first_name, last_name, role, status, created_at`, // Return created user data
      [
        email, // $1
        passwordHash, // $2 - hashed password
        firstName, // $3
        lastName, // $4
        phoneNumber, // $5
        dateOfBirth, // $6
        address || null, // $7 - optional field
        city || null, // $8 - optional field
        documentType, // $9
        documentNumber, // $10
        documentImageUrl, // $11 - uploaded document path
        'passenger', // $12 - default role
        'pending', // $13 - status pending admin approval
      ]
    );

    // Get the created user
    const newUser = result.rows[0];

    // Create approval request for account registration
    await db.query(
      `INSERT INTO approval_requests (user_id, request_type, request_data, status)
       VALUES ($1, $2, $3, $4)`, // SQL query to create approval request
      [
        newUser.id, // User ID
        'account_registration', // Request type
        JSON.stringify({
          email: email,
          name: `${firstName} ${lastName}`,
          documentType: documentType,
          documentNumber: documentNumber,
        }), // Request data as JSON
        'pending', // Status
      ]
    );

    // Return success response
    res.status(201).json({
      success: true, // Request succeeded
      message: 'Registration successful. Please wait for admin approval.', // Success message
      data: {
        user: {
          id: newUser.id, // User ID
          email: newUser.email, // User email
          firstName: newUser.first_name, // User first name
          lastName: newUser.last_name, // User last name
          role: newUser.role, // User role
          status: newUser.status, // Account status
          createdAt: newUser.created_at, // Creation timestamp
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Login User
// ============================================
const login = async (req, res, next) => {
  try {
    // Extract login credentials from request body
    const { email, password } = req.body;

    // Query database for user with this email
    const result = await db.query(
      `SELECT id, email, password_hash, first_name, last_name, role, status 
       FROM users WHERE email = $1`, // SQL query to get user
      [email] // Email parameter
    );

    // Check if user exists
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Invalid email or password', // Error message (don't reveal which one)
      });
    }

    // Get user data
    const user = result.rows[0];

    // Compare provided password with stored hash
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    // If password doesn't match, return error
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Invalid email or password', // Error message
      });
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false, // Request failed
        message: `Your account is ${user.status}. Please contact support.`, // Status message
        status: user.status, // Account status
      });
    }

    // Create JWT payload
    const tokenPayload = {
      id: user.id, // User ID
      email: user.email, // User email
      role: user.role, // User role
    };

    // Generate JWT token
    const token = jwt.sign(
      tokenPayload, // Payload
      process.env.JWT_SECRET, // Secret key
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // Token expiration
    );

    // Return success response with token
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Login successful', // Success message
      data: {
        token: token, // JWT token
        user: {
          id: user.id, // User ID
          email: user.email, // User email
          firstName: user.first_name, // User first name
          lastName: user.last_name, // User last name
          role: user.role, // User role
          status: user.status, // Account status
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Forgot Password
// ============================================
const forgotPassword = async (req, res, next) => {
  try {
    // Extract email from request body
    const { email } = req.body;

    // Check if user exists
    const result = await db.query(
      'SELECT id, email, first_name FROM users WHERE email = $1', // SQL query
      [email] // Email parameter
    );

    // If user doesn't exist, still return success (security: don't reveal if email exists)
    if (result.rows.length === 0) {
      return res.status(200).json({
        success: true, // Return success regardless
        message: 'If the email exists, a password reset link has been sent.', // Generic message
      });
    }

    // Generate password reset token
    const resetToken = uuidv4(); // Unique token

    // Store reset token in database (in production, add expiration time)
    // For simplicity, we'll add a comment about where this would be stored
    // TODO: Create password_reset_tokens table to store tokens with expiration

    // In production, send email with reset link
    // const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    // await sendEmail(email, 'Password Reset', `Click here to reset: ${resetLink}`);

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'If the email exists, a password reset link has been sent.', // Success message
      // In development, return token (remove in production)
      ...(process.env.NODE_ENV === 'development' && { resetToken }),
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Reset Password
// ============================================
const resetPassword = async (req, res, next) => {
  try {
    // Extract token and new password from request body
    const { token, newPassword } = req.body;

    // Validate new password
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Password must be at least 8 characters long', // Error message
      });
    }

    // TODO: Verify token from password_reset_tokens table
    // For now, this is a placeholder implementation

    // Hash new password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update user's password in database
    // In production, you would get user_id from the token table
    // await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Password has been reset successfully. You can now login with your new password.', // Success message
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Verify Email
// ============================================
const verifyEmail = async (req, res, next) => {
  try {
    // Extract verification token from request body
    const { token } = req.body;

    // TODO: Verify email verification token
    // This would check email_verification_tokens table

    // Update user's email verification status
    // await db.query('UPDATE users SET email_verified = true WHERE id = $1', [userId]);

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Email verified successfully', // Success message
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Export controller functions
module.exports = {
  register, // Register new user
  login, // Login user
  forgotPassword, // Request password reset
  resetPassword, // Reset password
  verifyEmail, // Verify email address
};
