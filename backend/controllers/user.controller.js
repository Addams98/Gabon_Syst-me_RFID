// ============================================
// User Controller
// Handles user profile and account operations
// ============================================

// Import database
const db = require('../config/database');

// Import bcrypt for password hashing
const bcrypt = require('bcrypt');

// ============================================
// Get User Profile
// ============================================
const getProfile = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Query database for user profile
    const result = await db.query(
      `SELECT id, email, first_name, last_name, phone_number, date_of_birth,
              address, city, country, document_type, document_number,
              document_image_url, role, status, created_at, updated_at
       FROM users 
       WHERE id = $1`, // SQL query
      [userId] // User ID parameter
    );

    // Check if user exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'User not found', // Error message
      });
    }

    // Get user data
    const user = result.rows[0];

    // Return user profile
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Profile retrieved successfully', // Success message
      data: {
        user: {
          id: user.id, // User ID
          email: user.email, // User email
          firstName: user.first_name, // User first name
          lastName: user.last_name, // User last name
          phoneNumber: user.phone_number, // Phone number
          dateOfBirth: user.date_of_birth, // Date of birth
          address: user.address, // Address
          city: user.city, // City
          country: user.country, // Country
          documentType: user.document_type, // Document type
          documentNumber: user.document_number, // Document number
          documentImageUrl: user.document_image_url, // Document image URL
          role: user.role, // User role
          status: user.status, // Account status
          createdAt: user.created_at, // Creation date
          updatedAt: user.updated_at, // Last update date
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Update User Profile
// ============================================
const updateProfile = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Extract updatable fields from request body
    const { firstName, lastName, phoneNumber, address, city } = req.body;

    // Build update query dynamically based on provided fields
    const updates = []; // Array to store UPDATE clauses
    const values = []; // Array to store parameter values
    let paramCount = 1; // Parameter counter for $1, $2, etc.

    // Add first_name if provided
    if (firstName) {
      updates.push(`first_name = $${paramCount}`);
      values.push(firstName);
      paramCount++;
    }

    // Add last_name if provided
    if (lastName) {
      updates.push(`last_name = $${paramCount}`);
      values.push(lastName);
      paramCount++;
    }

    // Add phone_number if provided
    if (phoneNumber) {
      updates.push(`phone_number = $${paramCount}`);
      values.push(phoneNumber);
      paramCount++;
    }

    // Add address if provided
    if (address !== undefined) {
      updates.push(`address = $${paramCount}`);
      values.push(address);
      paramCount++;
    }

    // Add city if provided
    if (city !== undefined) {
      updates.push(`city = $${paramCount}`);
      values.push(city);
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

    // Add user ID as last parameter
    values.push(userId);

    // Build and execute UPDATE query
    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, phone_number, address, city, updated_at
    `;

    // Execute query
    const result = await db.query(query, values);

    // Get updated user
    const updatedUser = result.rows[0];

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Profile updated successfully', // Success message
      data: {
        user: {
          id: updatedUser.id, // User ID
          email: updatedUser.email, // User email
          firstName: updatedUser.first_name, // Updated first name
          lastName: updatedUser.last_name, // Updated last name
          phoneNumber: updatedUser.phone_number, // Updated phone number
          address: updatedUser.address, // Updated address
          city: updatedUser.city, // Updated city
          updatedAt: updatedUser.updated_at, // Update timestamp
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Change Password
// ============================================
const changePassword = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Extract passwords from request body
    const { currentPassword, newPassword } = req.body;

    // Validate required fields
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Current password and new password are required', // Error message
      });
    }

    // Validate new password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'New password must be at least 8 characters long', // Error message
      });
    }

    // Get user's current password hash from database
    const result = await db.query(
      'SELECT password_hash FROM users WHERE id = $1', // SQL query
      [userId] // User ID parameter
    );

    // Check if user exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'User not found', // Error message
      });
    }

    // Get current password hash
    const currentPasswordHash = result.rows[0].password_hash;

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, currentPasswordHash);

    // If current password is incorrect, return error
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Current password is incorrect', // Error message
      });
    }

    // Hash new password
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password in database
    await db.query(
      `UPDATE users 
       SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`, // SQL query
      [newPasswordHash, userId] // Parameters
    );

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Password changed successfully', // Success message
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Get User By ID (Admin Only)
// ============================================
const getUserById = async (req, res, next) => {
  try {
    // Get user ID from route parameters
    const userId = req.params.userId;

    // Query database for user
    const result = await db.query(
      `SELECT id, email, first_name, last_name, phone_number, date_of_birth,
              address, city, country, document_type, document_number,
              document_image_url, role, status, created_at, updated_at
       FROM users 
       WHERE id = $1`, // SQL query
      [userId] // User ID parameter
    );

    // Check if user exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'User not found', // Error message
      });
    }

    // Get user data
    const user = result.rows[0];

    // Return user data
    res.status(200).json({
      success: true, // Request succeeded
      message: 'User retrieved successfully', // Success message
      data: {
        user: {
          id: user.id, // User ID
          email: user.email, // User email
          firstName: user.first_name, // First name
          lastName: user.last_name, // Last name
          phoneNumber: user.phone_number, // Phone number
          dateOfBirth: user.date_of_birth, // Date of birth
          address: user.address, // Address
          city: user.city, // City
          country: user.country, // Country
          documentType: user.document_type, // Document type
          documentNumber: user.document_number, // Document number
          documentImageUrl: user.document_image_url, // Document image URL
          role: user.role, // User role
          status: user.status, // Account status
          createdAt: user.created_at, // Creation date
          updatedAt: user.updated_at, // Last update date
        },
      },
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// ============================================
// Delete Account
// ============================================
const deleteAccount = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;

    // Extract password confirmation from request body
    const { password } = req.body;

    // Validate password provided
    if (!password) {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Password confirmation is required to delete account', // Error message
      });
    }

    // Get user's password hash from database
    const result = await db.query(
      'SELECT password_hash FROM users WHERE id = $1', // SQL query
      [userId] // User ID parameter
    );

    // Check if user exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false, // Request failed
        message: 'User not found', // Error message
      });
    }

    // Get password hash
    const passwordHash = result.rows[0].password_hash;

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, passwordHash);

    // If password is incorrect, return error
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false, // Request failed
        message: 'Password is incorrect', // Error message
      });
    }

    // Delete user account (CASCADE will delete related cards, transactions, etc.)
    await db.query(
      'DELETE FROM users WHERE id = $1', // SQL query
      [userId] // User ID parameter
    );

    // Return success response
    res.status(200).json({
      success: true, // Request succeeded
      message: 'Account deleted successfully', // Success message
    });
  } catch (error) {
    // Pass error to error handler middleware
    next(error);
  }
};

// Export controller functions
module.exports = {
  getProfile, // Get user profile
  updateProfile, // Update user profile
  changePassword, // Change password
  getUserById, // Get user by ID (admin)
  deleteAccount, // Delete account
};
