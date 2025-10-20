/**
 * @fileoverview User model with validation and business logic
 * @module models/User
 */

import Joi from 'joi';

/**
 * User data structure
 * @typedef {Object} User
 * @property {string} id - Unique identifier for the user
 * @property {string} email - User's email address
 * @property {string} username - User's username
 * @property {string} firstName - User's first name
 * @property {string} lastName - User's last name
 * @property {Date} createdAt - Account creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {boolean} isActive - Whether the user account is active
 * @property {string[]} roles - Array of user roles
 */

/**
 * User creation input
 * @typedef {Object} CreateUserInput
 * @property {string} email - User's email address
 * @property {string} username - User's username
 * @property {string} firstName - User's first name
 * @property {string} lastName - User's last name
 * @property {string} password - User's password
 */

/**
 * User update input
 * @typedef {Object} UpdateUserInput
 * @property {string} [email] - User's email address
 * @property {string} [username] - User's username
 * @property {string} [firstName] - User's first name
 * @property {string} [lastName] - User's last name
 * @property {boolean} [isActive] - Whether the user account is active
 */

/**
 * Validation schema for user creation
 * @constant {Joi.ObjectSchema}
 */
export const createUserSchema = Joi.object({
  email: Joi.string().email().required().description('Valid email address'),
  username: Joi.string().alphanum().min(3).max(30).required().description('Username (3-30 alphanumeric characters)'),
  firstName: Joi.string().min(1).max(50).required().description('First name (1-50 characters)'),
  lastName: Joi.string().min(1).max(50).required().description('Last name (1-50 characters)'),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])')).required()
    .description('Password must be at least 8 characters with uppercase, lowercase, number, and special character')
});

/**
 * Validation schema for user updates
 * @constant {Joi.ObjectSchema}
 */
export const updateUserSchema = Joi.object({
  email: Joi.string().email().description('Valid email address'),
  username: Joi.string().alphanum().min(3).max(30).description('Username (3-30 alphanumeric characters)'),
  firstName: Joi.string().min(1).max(50).description('First name (1-50 characters)'),
  lastName: Joi.string().min(1).max(50).description('Last name (1-50 characters)'),
  isActive: Joi.boolean().description('Account active status')
}).min(1);

/**
 * User model class with business logic and validation
 * @class UserModel
 */
export class UserModel {
  /**
   * In-memory storage for users (in production, use a real database)
   * @private
   * @static
   * @type {Map<string, User>}
   */
  static #users = new Map();

  /**
   * Creates a new user
   * @static
   * @async
   * @param {CreateUserInput} userData - User data for creation
   * @returns {Promise<User>} The created user (without password)
   * @throws {Error} If validation fails or user already exists
   * @example
   * const user = await UserModel.create({
   *   email: 'john@example.com',
   *   username: 'johndoe',
   *   firstName: 'John',
   *   lastName: 'Doe',
   *   password: 'SecurePass123!'
   * });
   */
  static async create(userData) {
    // Validate input
    const { error, value } = createUserSchema.validate(userData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    // Check if user already exists
    const existingUser = Array.from(this.#users.values()).find(
      user => user.email === value.email || user.username === value.username
    );
    
    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }

    // Create user
    const user = {
      id: this.#generateId(),
      email: value.email,
      username: value.username,
      firstName: value.firstName,
      lastName: value.lastName,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      roles: ['user']
    };

    this.#users.set(user.id, user);
    return user;
  }

  /**
   * Finds a user by ID
   * @static
   * @async
   * @param {string} id - User ID
   * @returns {Promise<User|null>} The user if found, null otherwise
   * @example
   * const user = await UserModel.findById('user-123');
   * if (user) {
   *   console.log(`Found user: ${user.username}`);
   * }
   */
  static async findById(id) {
    return this.#users.get(id) || null;
  }

  /**
   * Finds a user by email
   * @static
   * @async
   * @param {string} email - User email
   * @returns {Promise<User|null>} The user if found, null otherwise
   * @example
   * const user = await UserModel.findByEmail('john@example.com');
   */
  static async findByEmail(email) {
    return Array.from(this.#users.values()).find(user => user.email === email) || null;
  }

  /**
   * Gets all users with pagination
   * @static
   * @async
   * @param {Object} options - Query options
   * @param {number} [options.page=1] - Page number (1-based)
   * @param {number} [options.limit=10] - Items per page
   * @param {string} [options.sortBy='createdAt'] - Field to sort by
   * @param {string} [options.sortOrder='desc'] - Sort order ('asc' or 'desc')
   * @returns {Promise<{users: User[], total: number, page: number, totalPages: number}>} Paginated users
   * @example
   * const result = await UserModel.findAll({ page: 2, limit: 5 });
   * console.log(`Found ${result.users.length} users on page ${result.page}`);
   */
  static async findAll(options = {}) {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options;
    
    const users = Array.from(this.#users.values());
    
    // Sort users
    users.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = users.slice(startIndex, endIndex);

    return {
      users: paginatedUsers,
      total: users.length,
      page,
      totalPages: Math.ceil(users.length / limit)
    };
  }

  /**
   * Updates a user by ID
   * @static
   * @async
   * @param {string} id - User ID
   * @param {UpdateUserInput} updateData - Data to update
   * @returns {Promise<User|null>} The updated user if found, null otherwise
   * @throws {Error} If validation fails
   * @example
   * const updatedUser = await UserModel.update('user-123', {
   *   firstName: 'Jane',
   *   isActive: false
   * });
   */
  static async update(id, updateData) {
    // Validate input
    const { error, value } = updateUserSchema.validate(updateData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    const user = this.#users.get(id);
    if (!user) {
      return null;
    }

    // Update user
    const updatedUser = {
      ...user,
      ...value,
      updatedAt: new Date()
    };

    this.#users.set(id, updatedUser);
    return updatedUser;
  }

  /**
   * Deletes a user by ID
   * @static
   * @async
   * @param {string} id - User ID
   * @returns {Promise<boolean>} True if user was deleted, false if not found
   * @example
   * const deleted = await UserModel.delete('user-123');
   * if (deleted) {
   *   console.log('User successfully deleted');
   * }
   */
  static async delete(id) {
    return this.#users.delete(id);
  }

  /**
   * Generates a unique ID for users
   * @private
   * @static
   * @returns {string} Unique user ID
   */
  static #generateId() {
    return `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clears all users (for testing purposes)
   * @static
   * @returns {void}
   */
  static clearAll() {
    this.#users.clear();
  }

  /**
   * Gets the total number of users
   * @static
   * @returns {number} Total user count
   */
  static getCount() {
    return this.#users.size;
  }
}