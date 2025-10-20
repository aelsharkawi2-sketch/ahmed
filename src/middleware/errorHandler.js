/**
 * @fileoverview Global error handling middleware
 * @module middleware/errorHandler
 */

import { logger } from '../utils/logger.js';

/**
 * Custom application error class
 * @class AppError
 * @extends Error
 */
export class AppError extends Error {
  /**
   * Creates a new application error
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {boolean} [isOperational=true] - Whether this is an operational error
   * @example
   * throw new AppError('User not found', 404);
   */
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.name = 'AppError';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handling middleware for Express applications
 * @function errorHandler
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {void}
 * 
 * @description
 * This middleware handles all errors in the application and provides:
 * - Consistent error response format
 * - Appropriate HTTP status codes
 * - Error logging with different levels
 * - Development vs production error details
 * - Stack trace handling
 * 
 * @example
 * // In your main app file
 * import { errorHandler } from './middleware/errorHandler.js';
 * 
 * // Add as the last middleware
 * app.use(errorHandler);
 * 
 * @example
 * // Throwing errors in route handlers
 * router.get('/users/:id', asyncHandler(async (req, res) => {
 *   const user = await UserModel.findById(req.params.id);
 *   if (!user) {
 *     throw new AppError('User not found', 404);
 *   }
 *   res.json(user);
 * }));
 */
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error details
  const logContext = {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  };

  // Determine log level based on error type
  if (err.statusCode >= 500 || !err.isOperational) {
    logger.error('Server Error', {
      ...logContext,
      error: err.message,
      stack: err.stack
    });
  } else if (err.statusCode >= 400) {
    logger.warn('Client Error', {
      ...logContext,
      error: err.message
    });
  }

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error = handleValidationError(err);
  } else if (err.name === 'CastError') {
    error = handleCastError(err);
  } else if (err.code === 11000) {
    error = handleDuplicateFieldError(err);
  } else if (err.name === 'JsonWebTokenError') {
    error = handleJWTError(err);
  } else if (err.name === 'TokenExpiredError') {
    error = handleJWTExpiredError(err);
  }

  // Set default values
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Prepare error response
  const errorResponse = {
    success: false,
    error: message
  };

  // Add additional details in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
    errorResponse.details = error;
  }

  // Add request ID if available
  if (req.id) {
    errorResponse.requestId = req.id;
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * Handles Mongoose validation errors
 * @private
 * @param {Error} err - Validation error
 * @returns {AppError} Formatted application error
 */
function handleValidationError(err) {
  const errors = Object.values(err.errors).map(val => val.message);
  const message = `Invalid input data: ${errors.join('. ')}`;
  return new AppError(message, 400);
}

/**
 * Handles Mongoose cast errors (invalid ObjectId, etc.)
 * @private
 * @param {Error} err - Cast error
 * @returns {AppError} Formatted application error
 */
function handleCastError(err) {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
}

/**
 * Handles MongoDB duplicate field errors
 * @private
 * @param {Error} err - Duplicate field error
 * @returns {AppError} Formatted application error
 */
function handleDuplicateFieldError(err) {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `${field} '${value}' already exists`;
  return new AppError(message, 400);
}

/**
 * Handles JWT authentication errors
 * @private
 * @param {Error} err - JWT error
 * @returns {AppError} Formatted application error
 */
function handleJWTError(err) {
  return new AppError('Invalid token. Please log in again', 401);
}

/**
 * Handles JWT token expiration errors
 * @private
 * @param {Error} err - JWT expiration error
 * @returns {AppError} Formatted application error
 */
function handleJWTExpiredError(err) {
  return new AppError('Your token has expired. Please log in again', 401);
}