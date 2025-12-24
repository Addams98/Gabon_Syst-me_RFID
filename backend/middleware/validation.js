// ============================================
// Validation Schemas
// Input validation using Joi
// ============================================

// Import Joi for data validation
const Joi = require('joi');

// ============================================
// User Validation Schemas
// ============================================

// Schema for user registration
const registerSchema = Joi.object({
  // Email must be valid and required
  email: Joi.string()
    .email() // Must be valid email format
    .required() // Field is required
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  
  // Password must be strong
  password: Joi.string()
    .min(8) // Minimum 8 characters
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/) // Must contain uppercase, lowercase, number, and special char
    .required() // Field is required
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  
  // First name validation
  firstName: Joi.string()
    .min(2) // Minimum 2 characters
    .max(100) // Maximum 100 characters
    .required() // Field is required
    .messages({
      'string.min': 'First name must be at least 2 characters',
      'string.max': 'First name cannot exceed 100 characters',
      'any.required': 'First name is required',
    }),
  
  // Last name validation
  lastName: Joi.string()
    .min(2) // Minimum 2 characters
    .max(100) // Maximum 100 characters
    .required() // Field is required
    .messages({
      'string.min': 'Last name must be at least 2 characters',
      'string.max': 'Last name cannot exceed 100 characters',
      'any.required': 'Last name is required',
    }),
  
  // Phone number validation
  phoneNumber: Joi.string()
    .pattern(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/) // Valid phone format
    .required() // Field is required
    .messages({
      'string.pattern.base': 'Please provide a valid phone number',
      'any.required': 'Phone number is required',
    }),
  
  // Date of birth validation
  dateOfBirth: Joi.date()
    .max('now') // Cannot be in the future
    .required() // Field is required
    .messages({
      'date.max': 'Date of birth cannot be in the future',
      'any.required': 'Date of birth is required',
    }),
  
  // Address (optional)
  address: Joi.string()
    .max(500) // Maximum 500 characters
    .allow('', null) // Can be empty
    .optional(), // Field is optional
  
  // City (optional)
  city: Joi.string()
    .max(100) // Maximum 100 characters
    .allow('', null) // Can be empty
    .optional(), // Field is optional
  
  // Document type validation
  documentType: Joi.string()
    .valid('passport', 'national_id', 'driver_license') // Must be one of these
    .required() // Field is required
    .messages({
      'any.only': 'Document type must be passport, national_id, or driver_license',
      'any.required': 'Document type is required',
    }),
  
  // Document number validation
  documentNumber: Joi.string()
    .min(5) // Minimum 5 characters
    .max(100) // Maximum 100 characters
    .required() // Field is required
    .messages({
      'string.min': 'Document number must be at least 5 characters',
      'any.required': 'Document number is required',
    }),
});

// Schema for user login
const loginSchema = Joi.object({
  // Email validation
  email: Joi.string()
    .email() // Must be valid email
    .required() // Field is required
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  
  // Password validation
  password: Joi.string()
    .required() // Field is required
    .messages({
      'any.required': 'Password is required',
    }),
});

// ============================================
// Card Validation Schemas
// ============================================

// Schema for card recharge
const rechargeSchema = Joi.object({
  // Card ID validation
  cardId: Joi.number()
    .integer() // Must be integer
    .positive() // Must be positive
    .required() // Field is required
    .messages({
      'number.base': 'Card ID must be a number',
      'number.positive': 'Card ID must be positive',
      'any.required': 'Card ID is required',
    }),
  
  // Amount validation
  amount: Joi.number()
    .positive() // Must be positive
    .min(100) // Minimum 100 XAF
    .max(100000) // Maximum 100,000 XAF per transaction
    .required() // Field is required
    .messages({
      'number.positive': 'Amount must be positive',
      'number.min': 'Minimum recharge amount is 100 XAF',
      'number.max': 'Maximum recharge amount is 100,000 XAF',
      'any.required': 'Amount is required',
    }),
  
  // Payment method validation
  paymentMethod: Joi.string()
    .valid('airtel_money', 'mobile_money', 'bank_transfer', 'cash') // Allowed payment methods
    .required() // Field is required
    .messages({
      'any.only': 'Invalid payment method',
      'any.required': 'Payment method is required',
    }),
  
  // Payment reference (optional for some methods)
  paymentReference: Joi.string()
    .max(100) // Maximum 100 characters
    .optional() // Field is optional
    .allow('', null), // Can be empty
});

// Schema for reporting card as lost
const reportLostCardSchema = Joi.object({
  // Card ID validation
  cardId: Joi.number()
    .integer() // Must be integer
    .positive() // Must be positive
    .required() // Field is required
    .messages({
      'number.base': 'Card ID must be a number',
      'number.positive': 'Card ID must be positive',
      'any.required': 'Card ID is required',
    }),
  
  // Reason for reporting
  reason: Joi.string()
    .min(10) // Minimum 10 characters
    .max(500) // Maximum 500 characters
    .required() // Field is required
    .messages({
      'string.min': 'Please provide at least 10 characters explaining what happened',
      'string.max': 'Reason cannot exceed 500 characters',
      'any.required': 'Reason is required',
    }),
});

// Schema for card renewal request
const renewCardSchema = Joi.object({
  // Old card ID validation
  oldCardId: Joi.number()
    .integer() // Must be integer
    .positive() // Must be positive
    .required() // Field is required
    .messages({
      'number.base': 'Old card ID must be a number',
      'number.positive': 'Old card ID must be positive',
      'any.required': 'Old card ID is required',
    }),
  
  // Reason for renewal
  reason: Joi.string()
    .min(10) // Minimum 10 characters
    .max(500) // Maximum 500 characters
    .required() // Field is required
    .messages({
      'string.min': 'Please provide at least 10 characters explaining why you need renewal',
      'string.max': 'Reason cannot exceed 500 characters',
      'any.required': 'Reason is required',
    }),
});

// ============================================
// Bus Validation Schemas
// ============================================

// Schema for creating a bus
const createBusSchema = Joi.object({
  // Bus number validation
  busNumber: Joi.string()
    .min(2) // Minimum 2 characters
    .max(50) // Maximum 50 characters
    .required() // Field is required
    .messages({
      'string.min': 'Bus number must be at least 2 characters',
      'string.max': 'Bus number cannot exceed 50 characters',
      'any.required': 'Bus number is required',
    }),
  
  // License plate validation
  licensePlate: Joi.string()
    .min(5) // Minimum 5 characters
    .max(50) // Maximum 50 characters
    .required() // Field is required
    .messages({
      'string.min': 'License plate must be at least 5 characters',
      'string.max': 'License plate cannot exceed 50 characters',
      'any.required': 'License plate is required',
    }),
  
  // Capacity validation
  capacity: Joi.number()
    .integer() // Must be integer
    .min(10) // Minimum 10 passengers
    .max(200) // Maximum 200 passengers
    .required() // Field is required
    .messages({
      'number.min': 'Capacity must be at least 10',
      'number.max': 'Capacity cannot exceed 200',
      'any.required': 'Capacity is required',
    }),
  
  // Model (optional)
  model: Joi.string()
    .max(100) // Maximum 100 characters
    .optional() // Field is optional
    .allow('', null), // Can be empty
  
  // Assigned route (optional)
  assignedRoute: Joi.string()
    .max(255) // Maximum 255 characters
    .optional() // Field is optional
    .allow('', null), // Can be empty
});

// ============================================
// Validation Middleware Factory
// ============================================

// Creates a middleware to validate request data
const validate = (schema) => {
  return (req, res, next) => {
    // Validate request body against schema
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors, not just the first one
      stripUnknown: true, // Remove unknown fields
    });
    
    // If validation fails, return error
    if (error) {
      // Extract error details
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'), // Field name
        message: detail.message, // Error message
      }));
      
      return res.status(400).json({
        success: false, // Request failed
        message: 'Validation failed', // Error message
        errors: errors, // List of validation errors
      });
    }
    
    // Replace request body with validated and sanitized value
    req.body = value;
    
    // Continue to next middleware
    next();
  };
};

// Export validation schemas and middleware
module.exports = {
  // Validation schemas
  registerSchema,
  loginSchema,
  rechargeSchema,
  reportLostCardSchema,
  renewCardSchema,
  createBusSchema,
  
  // Validation middleware factory
  validate,
};
