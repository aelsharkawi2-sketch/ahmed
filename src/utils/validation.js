/**
 * @fileoverview Comprehensive validation utilities
 * @module utils/validation
 */

/**
 * Validation result object
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether the validation passed
 * @property {string[]} errors - Array of error messages
 * @property {*} value - The validated/transformed value
 */

/**
 * Email validation options
 * @typedef {Object} EmailOptions
 * @property {boolean} [allowEmpty=false] - Whether to allow empty strings
 * @property {string[]} [blockedDomains=[]] - Array of blocked email domains
 * @property {string[]} [allowedDomains=[]] - Array of allowed email domains (if specified, only these are allowed)
 */

/**
 * Password validation options
 * @typedef {Object} PasswordOptions
 * @property {number} [minLength=8] - Minimum password length
 * @property {number} [maxLength=128] - Maximum password length
 * @property {boolean} [requireUppercase=true] - Require at least one uppercase letter
 * @property {boolean} [requireLowercase=true] - Require at least one lowercase letter
 * @property {boolean} [requireNumbers=true] - Require at least one number
 * @property {boolean} [requireSpecialChars=true] - Require at least one special character
 * @property {string[]} [blockedPasswords=[]] - Array of blocked passwords
 */

/**
 * String validation options
 * @typedef {Object} StringOptions
 * @property {number} [minLength] - Minimum string length
 * @property {number} [maxLength] - Maximum string length
 * @property {RegExp} [pattern] - Regular expression pattern to match
 * @property {boolean} [trim=true] - Whether to trim whitespace
 * @property {boolean} [allowEmpty=false] - Whether to allow empty strings
 */

/**
 * Comprehensive validation utility class
 * @class Validator
 * 
 * @description
 * A utility class providing various validation methods for common data types.
 * All methods return a consistent ValidationResult object.
 * 
 * @example
 * // Basic usage
 * const result = Validator.email('user@example.com');
 * if (result.isValid) {
 *   console.log('Valid email:', result.value);
 * } else {
 *   console.log('Errors:', result.errors);
 * }
 * 
 * @example
 * // Chaining validations
 * const userValidation = Validator.object({
 *   email: (value) => Validator.email(value),
 *   password: (value) => Validator.password(value),
 *   age: (value) => Validator.number(value, { min: 18, max: 120 })
 * });
 */
export class Validator {
  /**
   * Validates an email address
   * @static
   * @param {string} value - Email to validate
   * @param {EmailOptions} [options={}] - Validation options
   * @returns {ValidationResult} Validation result
   * 
   * @example
   * // Basic email validation
   * const result = Validator.email('user@example.com');
   * 
   * @example
   * // With blocked domains
   * const result = Validator.email('user@spam.com', {
   *   blockedDomains: ['spam.com', 'temp.com']
   * });
   * 
   * @example
   * // With allowed domains only
   * const result = Validator.email('user@company.com', {
   *   allowedDomains: ['company.com', 'partner.com']
   * });
   */
  static email(value, options = {}) {
    const opts = {
      allowEmpty: false,
      blockedDomains: [],
      allowedDomains: [],
      ...options
    };

    const errors = [];

    // Check if empty
    if (!value || value.trim() === '') {
      if (opts.allowEmpty) {
        return { isValid: true, errors: [], value: '' };
      }
      errors.push('Email is required');
      return { isValid: false, errors, value };
    }

    const trimmedValue = value.trim();

    // Basic email format validation
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(trimmedValue)) {
      errors.push('Invalid email format');
      return { isValid: false, errors, value: trimmedValue };
    }

    // Extract domain
    const domain = trimmedValue.split('@')[1].toLowerCase();

    // Check blocked domains
    if (opts.blockedDomains.length > 0 && opts.blockedDomains.includes(domain)) {
      errors.push(`Email domain '${domain}' is not allowed`);
    }

    // Check allowed domains
    if (opts.allowedDomains.length > 0 && !opts.allowedDomains.includes(domain)) {
      errors.push(`Email domain '${domain}' is not in the allowed list`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      value: trimmedValue.toLowerCase()
    };
  }

  /**
   * Validates a password
   * @static
   * @param {string} value - Password to validate
   * @param {PasswordOptions} [options={}] - Validation options
   * @returns {ValidationResult} Validation result
   * 
   * @example
   * // Basic password validation
   * const result = Validator.password('SecurePass123!');
   * 
   * @example
   * // Custom requirements
   * const result = Validator.password('mypass', {
   *   minLength: 6,
   *   requireUppercase: false,
   *   requireSpecialChars: false
   * });
   */
  static password(value, options = {}) {
    const opts = {
      minLength: 8,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      blockedPasswords: ['password', '123456', 'qwerty', 'admin'],
      ...options
    };

    const errors = [];

    if (!value) {
      errors.push('Password is required');
      return { isValid: false, errors, value };
    }

    // Length validation
    if (value.length < opts.minLength) {
      errors.push(`Password must be at least ${opts.minLength} characters long`);
    }

    if (value.length > opts.maxLength) {
      errors.push(`Password must not exceed ${opts.maxLength} characters`);
    }

    // Character requirements
    if (opts.requireUppercase && !/[A-Z]/.test(value)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (opts.requireLowercase && !/[a-z]/.test(value)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (opts.requireNumbers && !/\d/.test(value)) {
      errors.push('Password must contain at least one number');
    }

    if (opts.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\?]/.test(value)) {
      errors.push('Password must contain at least one special character');
    }

    // Blocked passwords
    if (opts.blockedPasswords.includes(value.toLowerCase())) {
      errors.push('This password is too common and not allowed');
    }

    return {
      isValid: errors.length === 0,
      errors,
      value
    };
  }

  /**
   * Validates a string
   * @static
   * @param {string} value - String to validate
   * @param {StringOptions} [options={}] - Validation options
   * @returns {ValidationResult} Validation result
   * 
   * @example
   * // Basic string validation
   * const result = Validator.string('Hello World', {
   *   minLength: 5,
   *   maxLength: 50
   * });
   * 
   * @example
   * // With pattern matching
   * const result = Validator.string('ABC123', {
   *   pattern: /^[A-Z]{3}\d{3}$/,
   *   trim: false
   * });
   */
  static string(value, options = {}) {
    const opts = {
      minLength: 0,
      maxLength: Infinity,
      pattern: null,
      trim: true,
      allowEmpty: false,
      ...options
    };

    const errors = [];

    if (value === null || value === undefined) {
      if (opts.allowEmpty) {
        return { isValid: true, errors: [], value: '' };
      }
      errors.push('Value is required');
      return { isValid: false, errors, value };
    }

    let processedValue = opts.trim ? value.toString().trim() : value.toString();

    // Empty check
    if (processedValue === '' && !opts.allowEmpty) {
      errors.push('Value cannot be empty');
      return { isValid: false, errors, value: processedValue };
    }

    // Length validation
    if (processedValue.length < opts.minLength) {
      errors.push(`Value must be at least ${opts.minLength} characters long`);
    }

    if (processedValue.length > opts.maxLength) {
      errors.push(`Value must not exceed ${opts.maxLength} characters`);
    }

    // Pattern validation
    if (opts.pattern && !opts.pattern.test(processedValue)) {
      errors.push('Value does not match the required pattern');
    }

    return {
      isValid: errors.length === 0,
      errors,
      value: processedValue
    };
  }

  /**
   * Validates a number
   * @static
   * @param {*} value - Value to validate as number
   * @param {Object} [options={}] - Validation options
   * @param {number} [options.min] - Minimum value
   * @param {number} [options.max] - Maximum value
   * @param {boolean} [options.integer=false] - Whether value must be an integer
   * @param {boolean} [options.positive=false] - Whether value must be positive
   * @returns {ValidationResult} Validation result
   * 
   * @example
   * // Basic number validation
   * const result = Validator.number('42', { min: 0, max: 100 });
   * 
   * @example
   * // Integer validation
   * const result = Validator.number(42.5, { integer: true });
   */
  static number(value, options = {}) {
    const opts = {
      min: -Infinity,
      max: Infinity,
      integer: false,
      positive: false,
      ...options
    };

    const errors = [];

    if (value === null || value === undefined || value === '') {
      errors.push('Number is required');
      return { isValid: false, errors, value };
    }

    const numValue = Number(value);

    if (isNaN(numValue)) {
      errors.push('Value must be a valid number');
      return { isValid: false, errors, value };
    }

    // Range validation
    if (numValue < opts.min) {
      errors.push(`Number must be at least ${opts.min}`);
    }

    if (numValue > opts.max) {
      errors.push(`Number must not exceed ${opts.max}`);
    }

    // Integer validation
    if (opts.integer && !Number.isInteger(numValue)) {
      errors.push('Number must be an integer');
    }

    // Positive validation
    if (opts.positive && numValue <= 0) {
      errors.push('Number must be positive');
    }

    return {
      isValid: errors.length === 0,
      errors,
      value: numValue
    };
  }

  /**
   * Validates a URL
   * @static
   * @param {string} value - URL to validate
   * @param {Object} [options={}] - Validation options
   * @param {string[]} [options.protocols=['http', 'https']] - Allowed protocols
   * @param {boolean} [options.requireProtocol=true] - Whether protocol is required
   * @returns {ValidationResult} Validation result
   * 
   * @example
   * const result = Validator.url('https://example.com');
   * 
   * @example
   * // Allow custom protocols
   * const result = Validator.url('ftp://files.example.com', {
   *   protocols: ['http', 'https', 'ftp']
   * });
   */
  static url(value, options = {}) {
    const opts = {
      protocols: ['http', 'https'],
      requireProtocol: true,
      ...options
    };

    const errors = [];

    if (!value || value.trim() === '') {
      errors.push('URL is required');
      return { isValid: false, errors, value };
    }

    const trimmedValue = value.trim();

    try {
      const url = new URL(trimmedValue);
      
      if (opts.requireProtocol && !opts.protocols.includes(url.protocol.slice(0, -1))) {
        errors.push(`URL protocol must be one of: ${opts.protocols.join(', ')}`);
      }
    } catch (error) {
      errors.push('Invalid URL format');
    }

    return {
      isValid: errors.length === 0,
      errors,
      value: trimmedValue
    };
  }

  /**
   * Validates an object with multiple fields
   * @static
   * @param {Object} schema - Validation schema with field validators
   * @returns {Function} Validator function for objects
   * 
   * @example
   * const userValidator = Validator.object({
   *   email: (value) => Validator.email(value),
   *   age: (value) => Validator.number(value, { min: 18, max: 120 }),
   *   name: (value) => Validator.string(value, { minLength: 2, maxLength: 50 })
   * });
   * 
   * const result = userValidator({
   *   email: 'user@example.com',
   *   age: 25,
   *   name: 'John Doe'
   * });
   */
  static object(schema) {
    return function validateObject(obj) {
      const errors = [];
      const validatedValues = {};

      if (!obj || typeof obj !== 'object') {
        return {
          isValid: false,
          errors: ['Value must be an object'],
          value: obj
        };
      }

      for (const [field, validator] of Object.entries(schema)) {
        if (typeof validator !== 'function') {
          errors.push(`Invalid validator for field '${field}'`);
          continue;
        }

        const fieldResult = validator(obj[field]);
        
        if (!fieldResult.isValid) {
          fieldResult.errors.forEach(error => {
            errors.push(`${field}: ${error}`);
          });
        } else {
          validatedValues[field] = fieldResult.value;
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        value: validatedValues
      };
    };
  }

  /**
   * Validates an array of values
   * @static
   * @param {Function} itemValidator - Validator function for each item
   * @param {Object} [options={}] - Array validation options
   * @param {number} [options.minLength=0] - Minimum array length
   * @param {number} [options.maxLength=Infinity] - Maximum array length
   * @returns {Function} Validator function for arrays
   * 
   * @example
   * const emailListValidator = Validator.array(
   *   (email) => Validator.email(email),
   *   { minLength: 1, maxLength: 10 }
   * );
   * 
   * const result = emailListValidator([
   *   'user1@example.com',
   *   'user2@example.com'
   * ]);
   */
  static array(itemValidator, options = {}) {
    const opts = {
      minLength: 0,
      maxLength: Infinity,
      ...options
    };

    return function validateArray(arr) {
      const errors = [];
      const validatedValues = [];

      if (!Array.isArray(arr)) {
        return {
          isValid: false,
          errors: ['Value must be an array'],
          value: arr
        };
      }

      // Length validation
      if (arr.length < opts.minLength) {
        errors.push(`Array must have at least ${opts.minLength} items`);
      }

      if (arr.length > opts.maxLength) {
        errors.push(`Array must not exceed ${opts.maxLength} items`);
      }

      // Validate each item
      arr.forEach((item, index) => {
        const itemResult = itemValidator(item);
        
        if (!itemResult.isValid) {
          itemResult.errors.forEach(error => {
            errors.push(`Item ${index}: ${error}`);
          });
        } else {
          validatedValues.push(itemResult.value);
        }
      });

      return {
        isValid: errors.length === 0,
        errors,
        value: validatedValues
      };
    };
  }
}