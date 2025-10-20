/**
 * @fileoverview User API routes with comprehensive documentation
 * @module routes/userRoutes
 */

import { Router } from 'express';
import { UserModel } from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

/**
 * @api {get} /api/users Get all users
 * @apiName GetUsers
 * @apiGroup Users
 * @apiVersion 1.0.0
 * 
 * @apiDescription Retrieves a paginated list of all users in the system.
 * 
 * @apiQuery {Number} [page=1] Page number for pagination (minimum: 1)
 * @apiQuery {Number} [limit=10] Number of users per page (minimum: 1, maximum: 100)
 * @apiQuery {String="createdAt","updatedAt","email","username"} [sortBy="createdAt"] Field to sort by
 * @apiQuery {String="asc","desc"} [sortOrder="desc"] Sort order
 * 
 * @apiSuccess {Object[]} users Array of user objects
 * @apiSuccess {String} users.id Unique user identifier
 * @apiSuccess {String} users.email User's email address
 * @apiSuccess {String} users.username User's username
 * @apiSuccess {String} users.firstName User's first name
 * @apiSuccess {String} users.lastName User's last name
 * @apiSuccess {Date} users.createdAt Account creation timestamp
 * @apiSuccess {Date} users.updatedAt Last update timestamp
 * @apiSuccess {Boolean} users.isActive Account active status
 * @apiSuccess {String[]} users.roles Array of user roles
 * @apiSuccess {Number} total Total number of users
 * @apiSuccess {Number} page Current page number
 * @apiSuccess {Number} totalPages Total number of pages
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "users": [
 *     {
 *       "id": "user-1634567890123-abc123def",
 *       "email": "john@example.com",
 *       "username": "johndoe",
 *       "firstName": "John",
 *       "lastName": "Doe",
 *       "createdAt": "2023-06-15T10:30:00.000Z",
 *       "updatedAt": "2023-06-15T10:30:00.000Z",
 *       "isActive": true,
 *       "roles": ["user"]
 *     }
 *   ],
 *   "total": 1,
 *   "page": 1,
 *   "totalPages": 1
 * }
 * 
 * @apiError (400 Bad Request) {String} error Invalid query parameters
 * @apiError (500 Internal Server Error) {String} error Server error message
 * 
 * @apiExample {curl} Example usage:
 * curl -X GET "http://localhost:3000/api/users?page=1&limit=5&sortBy=email&sortOrder=asc"
 * 
 * @apiExample {javascript} JavaScript fetch:
 * const response = await fetch('/api/users?page=1&limit=10');
 * const data = await response.json();
 * console.log(`Found ${data.total} users`);
 */
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
  
  // Validate query parameters
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  if (isNaN(pageNum) || pageNum < 1) {
    return res.status(400).json({ error: 'Page must be a positive integer' });
  }
  
  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
    return res.status(400).json({ error: 'Limit must be between 1 and 100' });
  }

  const result = await UserModel.findAll({
    page: pageNum,
    limit: limitNum,
    sortBy,
    sortOrder
  });

  res.json(result);
}));

/**
 * @api {get} /api/users/:id Get user by ID
 * @apiName GetUserById
 * @apiGroup Users
 * @apiVersion 1.0.0
 * 
 * @apiDescription Retrieves a specific user by their unique identifier.
 * 
 * @apiParam {String} id User's unique identifier
 * 
 * @apiSuccess {String} id Unique user identifier
 * @apiSuccess {String} email User's email address
 * @apiSuccess {String} username User's username
 * @apiSuccess {String} firstName User's first name
 * @apiSuccess {String} lastName User's last name
 * @apiSuccess {Date} createdAt Account creation timestamp
 * @apiSuccess {Date} updatedAt Last update timestamp
 * @apiSuccess {Boolean} isActive Account active status
 * @apiSuccess {String[]} roles Array of user roles
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": "user-1634567890123-abc123def",
 *   "email": "john@example.com",
 *   "username": "johndoe",
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "createdAt": "2023-06-15T10:30:00.000Z",
 *   "updatedAt": "2023-06-15T10:30:00.000Z",
 *   "isActive": true,
 *   "roles": ["user"]
 * }
 * 
 * @apiError (404 Not Found) {String} error User not found
 * @apiError (500 Internal Server Error) {String} error Server error message
 * 
 * @apiExample {curl} Example usage:
 * curl -X GET "http://localhost:3000/api/users/user-1634567890123-abc123def"
 */
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const user = await UserModel.findById(id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json(user);
}));

/**
 * @api {post} /api/users Create new user
 * @apiName CreateUser
 * @apiGroup Users
 * @apiVersion 1.0.0
 * 
 * @apiDescription Creates a new user account with the provided information.
 * 
 * @apiBody {String} email User's email address (must be unique and valid)
 * @apiBody {String} username User's username (3-30 alphanumeric characters, must be unique)
 * @apiBody {String} firstName User's first name (1-50 characters)
 * @apiBody {String} lastName User's last name (1-50 characters)
 * @apiBody {String} password User's password (minimum 8 characters with uppercase, lowercase, number, and special character)
 * 
 * @apiSuccess (201 Created) {String} id Unique user identifier
 * @apiSuccess (201 Created) {String} email User's email address
 * @apiSuccess (201 Created) {String} username User's username
 * @apiSuccess (201 Created) {String} firstName User's first name
 * @apiSuccess (201 Created) {String} lastName User's last name
 * @apiSuccess (201 Created) {Date} createdAt Account creation timestamp
 * @apiSuccess (201 Created) {Date} updatedAt Last update timestamp
 * @apiSuccess (201 Created) {Boolean} isActive Account active status
 * @apiSuccess (201 Created) {String[]} roles Array of user roles
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 201 Created
 * {
 *   "id": "user-1634567890123-abc123def",
 *   "email": "john@example.com",
 *   "username": "johndoe",
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "createdAt": "2023-06-15T10:30:00.000Z",
 *   "updatedAt": "2023-06-15T10:30:00.000Z",
 *   "isActive": true,
 *   "roles": ["user"]
 * }
 * 
 * @apiError (400 Bad Request) {String} error Validation error or user already exists
 * @apiError (500 Internal Server Error) {String} error Server error message
 * 
 * @apiExample {curl} Example usage:
 * curl -X POST "http://localhost:3000/api/users" \
 *   -H "Content-Type: application/json" \
 *   -d '{
 *     "email": "john@example.com",
 *     "username": "johndoe",
 *     "firstName": "John",
 *     "lastName": "Doe",
 *     "password": "SecurePass123!"
 *   }'
 * 
 * @apiExample {javascript} JavaScript fetch:
 * const response = await fetch('/api/users', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({
 *     email: 'john@example.com',
 *     username: 'johndoe',
 *     firstName: 'John',
 *     lastName: 'Doe',
 *     password: 'SecurePass123!'
 *   })
 * });
 * const user = await response.json();
 */
router.post('/', asyncHandler(async (req, res) => {
  try {
    const user = await UserModel.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}));

/**
 * @api {put} /api/users/:id Update user
 * @apiName UpdateUser
 * @apiGroup Users
 * @apiVersion 1.0.0
 * 
 * @apiDescription Updates an existing user's information. Only provided fields will be updated.
 * 
 * @apiParam {String} id User's unique identifier
 * 
 * @apiBody {String} [email] User's email address (must be valid if provided)
 * @apiBody {String} [username] User's username (3-30 alphanumeric characters if provided)
 * @apiBody {String} [firstName] User's first name (1-50 characters if provided)
 * @apiBody {String} [lastName] User's last name (1-50 characters if provided)
 * @apiBody {Boolean} [isActive] Account active status
 * 
 * @apiSuccess {String} id Unique user identifier
 * @apiSuccess {String} email User's email address
 * @apiSuccess {String} username User's username
 * @apiSuccess {String} firstName User's first name
 * @apiSuccess {String} lastName User's last name
 * @apiSuccess {Date} createdAt Account creation timestamp
 * @apiSuccess {Date} updatedAt Last update timestamp
 * @apiSuccess {Boolean} isActive Account active status
 * @apiSuccess {String[]} roles Array of user roles
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": "user-1634567890123-abc123def",
 *   "email": "john.doe@example.com",
 *   "username": "johndoe",
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "createdAt": "2023-06-15T10:30:00.000Z",
 *   "updatedAt": "2023-06-15T11:45:00.000Z",
 *   "isActive": true,
 *   "roles": ["user"]
 * }
 * 
 * @apiError (400 Bad Request) {String} error Validation error
 * @apiError (404 Not Found) {String} error User not found
 * @apiError (500 Internal Server Error) {String} error Server error message
 * 
 * @apiExample {curl} Example usage:
 * curl -X PUT "http://localhost:3000/api/users/user-1634567890123-abc123def" \
 *   -H "Content-Type: application/json" \
 *   -d '{"email": "john.doe@example.com", "isActive": false}'
 */
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  try {
    const user = await UserModel.update(id, req.body);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}));

/**
 * @api {delete} /api/users/:id Delete user
 * @apiName DeleteUser
 * @apiGroup Users
 * @apiVersion 1.0.0
 * 
 * @apiDescription Permanently deletes a user account from the system.
 * 
 * @apiParam {String} id User's unique identifier
 * 
 * @apiSuccess {String} message Confirmation message
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "message": "User deleted successfully"
 * }
 * 
 * @apiError (404 Not Found) {String} error User not found
 * @apiError (500 Internal Server Error) {String} error Server error message
 * 
 * @apiExample {curl} Example usage:
 * curl -X DELETE "http://localhost:3000/api/users/user-1634567890123-abc123def"
 */
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const deleted = await UserModel.delete(id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ message: 'User deleted successfully' });
}));

export { router as userRoutes };