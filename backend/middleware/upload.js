// ============================================
// File Upload Middleware
// Handles document and image uploads
// ============================================

// Import multer for file uploads
const multer = require('multer');

// Import path module for file path operations
const path = require('path');

// Import fs for file system operations
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || './uploads';

// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true }); // Create directory recursively
}

// ============================================
// Configure Storage
// ============================================

// Configure how files should be stored
const storage = multer.diskStorage({
  // Destination directory for uploaded files
  destination: (req, file, cb) => {
    // Organize uploads by type
    let subDir = 'documents'; // Default subdirectory
    
    // Determine subdirectory based on fieldname
    if (file.fieldname === 'profileImage') {
      subDir = 'profiles'; // Profile images
    } else if (file.fieldname === 'documentImage') {
      subDir = 'documents'; // ID documents
    }
    
    // Full path to subdirectory
    const fullPath = path.join(uploadDir, subDir);
    
    // Create subdirectory if it doesn't exist
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    // Call callback with destination path
    cb(null, fullPath);
  },
  
  // Generate unique filename for uploaded file
  filename: (req, file, cb) => {
    // Get original file extension
    const ext = path.extname(file.originalname);
    
    // Generate unique filename using timestamp and random string
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
    
    // Call callback with generated filename
    cb(null, uniqueName);
  },
});

// ============================================
// File Filter
// ============================================

// Filter to accept only specific file types
const fileFilter = (req, file, cb) => {
  // Allowed file extensions
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf', '.gif'];
  
  // Get file extension
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Check if extension is allowed
  if (allowedExtensions.includes(ext)) {
    // Accept the file
    cb(null, true);
  } else {
    // Reject the file with error message
    cb(new Error(`Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`), false);
  }
};

// ============================================
// Configure Multer
// ============================================

// Create multer instance with configuration
const upload = multer({
  storage: storage, // Storage configuration
  fileFilter: fileFilter, // File type filter
  limits: {
    fileSize: (process.env.MAX_FILE_SIZE || 5) * 1024 * 1024, // Max file size (default 5MB)
  },
});

// ============================================
// Error Handler for Multer
// ============================================

// Middleware to handle multer errors
const handleMulterError = (err, req, res, next) => {
  // Check if error is from multer
  if (err instanceof multer.MulterError) {
    // Handle specific multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false, // Request failed
        message: `File too large. Maximum size is ${process.env.MAX_FILE_SIZE || 5}MB.`, // Error message
      });
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false, // Request failed
        message: 'Unexpected field name in file upload.', // Error message
      });
    }
    
    // Other multer errors
    return res.status(400).json({
      success: false, // Request failed
      message: err.message, // Error message
    });
  } else if (err) {
    // Handle custom errors (like invalid file type)
    return res.status(400).json({
      success: false, // Request failed
      message: err.message, // Error message
    });
  }
  
  // No error, continue to next middleware
  next();
};

// Export upload middleware and error handler
module.exports = {
  upload, // Multer upload instance
  handleMulterError, // Error handler
};
