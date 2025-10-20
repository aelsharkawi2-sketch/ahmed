/**
 * @fileoverview Async error handling middleware
 * @module middleware/asyncHandler
 */

/**
 * Wraps async route handlers to catch and forward errors to Express error handler
 * @function asyncHandler
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 * @example
 * // Wrap an async route handler
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await UserModel.findAll();
 *   res.json(users);
 * }));
 * 
 * @example
 * // Without asyncHandler (manual error handling)
 * router.get('/users', async (req, res, next) => {
 *   try {
 *     const users = await UserModel.findAll();
 *     res.json(users);
 *   } catch (error) {
 *     next(error);
 *   }
 * });
 * 
 * // With asyncHandler (automatic error handling)
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await UserModel.findAll();
 *   res.json(users);
 * }));
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};