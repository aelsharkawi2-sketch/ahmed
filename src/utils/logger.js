/**
 * @fileoverview Logging utility with multiple levels and formatting
 * @module utils/logger
 */

/**
 * Log levels enumeration
 * @readonly
 * @enum {string}
 */
export const LogLevel = {
  /** Error level - for error conditions */
  ERROR: 'ERROR',
  /** Warning level - for warning conditions */
  WARN: 'WARN',
  /** Info level - for informational messages */
  INFO: 'INFO',
  /** Debug level - for debug information */
  DEBUG: 'DEBUG'
};

/**
 * Logger configuration options
 * @typedef {Object} LoggerConfig
 * @property {LogLevel} level - Minimum log level to output
 * @property {boolean} timestamp - Whether to include timestamps
 * @property {boolean} colors - Whether to use colored output
 * @property {string} format - Log format ('json' or 'text')
 */

/**
 * Log entry structure
 * @typedef {Object} LogEntry
 * @property {string} level - Log level
 * @property {string} message - Log message
 * @property {Date} timestamp - Log timestamp
 * @property {Object} [meta] - Additional metadata
 */

/**
 * ANSI color codes for console output
 * @private
 * @readonly
 */
const COLORS = {
  ERROR: '\x1b[31m', // Red
  WARN: '\x1b[33m',  // Yellow
  INFO: '\x1b[36m',  // Cyan
  DEBUG: '\x1b[37m', // White
  RESET: '\x1b[0m'   // Reset
};

/**
 * Logger class providing structured logging capabilities
 * @class Logger
 * 
 * @example
 * // Create a logger instance
 * const logger = new Logger({
 *   level: LogLevel.INFO,
 *   timestamp: true,
 *   colors: true,
 *   format: 'text'
 * });
 * 
 * // Log messages at different levels
 * logger.info('Application started');
 * logger.warn('This is a warning');
 * logger.error('An error occurred', { userId: '123' });
 */
export class Logger {
  /**
   * Creates a new Logger instance
   * @param {LoggerConfig} [config={}] - Logger configuration
   * @example
   * const logger = new Logger({
   *   level: LogLevel.DEBUG,
   *   timestamp: true,
   *   colors: process.stdout.isTTY,
   *   format: 'json'
   * });
   */
  constructor(config = {}) {
    this.config = {
      level: LogLevel.INFO,
      timestamp: true,
      colors: process.stdout.isTTY,
      format: 'text',
      ...config
    };

    // Define log level hierarchy
    this.levels = {
      [LogLevel.ERROR]: 0,
      [LogLevel.WARN]: 1,
      [LogLevel.INFO]: 2,
      [LogLevel.DEBUG]: 3
    };
  }

  /**
   * Logs an error message
   * @param {string} message - Error message
   * @param {Object} [meta={}] - Additional metadata
   * @returns {void}
   * @example
   * logger.error('Database connection failed', { 
   *   error: err.message,
   *   retryCount: 3 
   * });
   */
  error(message, meta = {}) {
    this.log(LogLevel.ERROR, message, meta);
  }

  /**
   * Logs a warning message
   * @param {string} message - Warning message
   * @param {Object} [meta={}] - Additional metadata
   * @returns {void}
   * @example
   * logger.warn('API rate limit approaching', { 
   *   currentRate: 95,
   *   limit: 100 
   * });
   */
  warn(message, meta = {}) {
    this.log(LogLevel.WARN, message, meta);
  }

  /**
   * Logs an informational message
   * @param {string} message - Info message
   * @param {Object} [meta={}] - Additional metadata
   * @returns {void}
   * @example
   * logger.info('User logged in', { 
   *   userId: '123',
   *   ip: '192.168.1.1' 
   * });
   */
  info(message, meta = {}) {
    this.log(LogLevel.INFO, message, meta);
  }

  /**
   * Logs a debug message
   * @param {string} message - Debug message
   * @param {Object} [meta={}] - Additional metadata
   * @returns {void}
   * @example
   * logger.debug('Processing request', { 
   *   requestId: 'req-123',
   *   duration: '45ms' 
   * });
   */
  debug(message, meta = {}) {
    this.log(LogLevel.DEBUG, message, meta);
  }

  /**
   * Core logging method
   * @private
   * @param {LogLevel} level - Log level
   * @param {string} message - Log message
   * @param {Object} [meta={}] - Additional metadata
   * @returns {void}
   */
  log(level, message, meta = {}) {
    // Check if this log level should be output
    if (this.levels[level] > this.levels[this.config.level]) {
      return;
    }

    const logEntry = {
      level,
      message,
      timestamp: new Date(),
      ...meta
    };

    if (this.config.format === 'json') {
      console.log(JSON.stringify(logEntry));
    } else {
      console.log(this.formatTextLog(logEntry));
    }
  }

  /**
   * Formats a log entry for text output
   * @private
   * @param {LogEntry} entry - Log entry to format
   * @returns {string} Formatted log string
   */
  formatTextLog(entry) {
    let output = '';

    // Add timestamp if enabled
    if (this.config.timestamp) {
      output += `[${entry.timestamp.toISOString()}] `;
    }

    // Add colored level if colors are enabled
    if (this.config.colors) {
      output += `${COLORS[entry.level]}${entry.level.padEnd(5)}${COLORS.RESET} `;
    } else {
      output += `${entry.level.padEnd(5)} `;
    }

    // Add message
    output += entry.message;

    // Add metadata if present
    const metaKeys = Object.keys(entry).filter(
      key => !['level', 'message', 'timestamp'].includes(key)
    );
    
    if (metaKeys.length > 0) {
      const metaObj = {};
      metaKeys.forEach(key => {
        metaObj[key] = entry[key];
      });
      output += ` ${JSON.stringify(metaObj)}`;
    }

    return output;
  }

  /**
   * Creates a child logger with additional context
   * @param {Object} context - Additional context to include in all logs
   * @returns {Logger} New logger instance with context
   * @example
   * const requestLogger = logger.child({ requestId: 'req-123' });
   * requestLogger.info('Processing request'); // Will include requestId in output
   */
  child(context) {
    const childLogger = new Logger(this.config);
    
    // Override the log method to include context
    const originalLog = childLogger.log.bind(childLogger);
    childLogger.log = (level, message, meta = {}) => {
      originalLog(level, message, { ...context, ...meta });
    };

    return childLogger;
  }

  /**
   * Sets the minimum log level
   * @param {LogLevel} level - New minimum log level
   * @returns {void}
   * @example
   * logger.setLevel(LogLevel.DEBUG); // Enable debug logging
   */
  setLevel(level) {
    if (this.levels.hasOwnProperty(level)) {
      this.config.level = level;
    } else {
      throw new Error(`Invalid log level: ${level}`);
    }
  }

  /**
   * Gets the current log level
   * @returns {LogLevel} Current log level
   * @example
   * const currentLevel = logger.getLevel();
   * console.log(`Current log level: ${currentLevel}`);
   */
  getLevel() {
    return this.config.level;
  }
}

/**
 * Default logger instance
 * @type {Logger}
 * @example
 * import { logger } from './utils/logger.js';
 * logger.info('Application started');
 */
export const logger = new Logger({
  level: process.env.LOG_LEVEL || LogLevel.INFO,
  timestamp: true,
  colors: process.stdout.isTTY,
  format: process.env.LOG_FORMAT || 'text'
});