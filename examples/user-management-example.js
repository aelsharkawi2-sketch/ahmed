/**
 * @fileoverview Complete user management example demonstrating API usage
 * @example
 * // Run this example:
 * node examples/user-management-example.js
 */

import { UserModel } from '../src/models/User.js';
import { logger } from '../src/utils/logger.js';
import { Validator } from '../src/utils/validation.js';

/**
 * Comprehensive user management example
 * Demonstrates:
 * - User creation with validation
 * - User retrieval and pagination
 * - User updates
 * - Error handling
 * - Logging
 */
async function userManagementExample() {
  logger.info('Starting user management example');

  try {
    // Example 1: Create multiple users
    logger.info('Creating sample users...');
    
    const sampleUsers = [
      {
        email: 'john.doe@example.com',
        username: 'johndoe',
        firstName: 'John',
        lastName: 'Doe',
        password: 'SecurePass123!'
      },
      {
        email: 'jane.smith@example.com',
        username: 'janesmith',
        firstName: 'Jane',
        lastName: 'Smith',
        password: 'AnotherPass456!'
      },
      {
        email: 'bob.wilson@example.com',
        username: 'bobwilson',
        firstName: 'Bob',
        lastName: 'Wilson',
        password: 'StrongPass789!'
      }
    ];

    const createdUsers = [];
    
    for (const userData of sampleUsers) {
      try {
        // Validate user data before creation
        const userValidator = Validator.object({
          email: (value) => Validator.email(value),
          username: (value) => Validator.string(value, { minLength: 3, maxLength: 30 }),
          firstName: (value) => Validator.string(value, { minLength: 1, maxLength: 50 }),
          lastName: (value) => Validator.string(value, { minLength: 1, maxLength: 50 }),
          password: (value) => Validator.password(value)
        });

        const validationResult = userValidator(userData);
        
        if (!validationResult.isValid) {
          logger.error('Validation failed for user:', {
            email: userData.email,
            errors: validationResult.errors
          });
          continue;
        }

        const user = await UserModel.create(userData);
        createdUsers.push(user);
        
        logger.info('User created successfully:', {
          id: user.id,
          email: user.email,
          username: user.username
        });
        
      } catch (error) {
        logger.error('Failed to create user:', {
          email: userData.email,
          error: error.message
        });
      }
    }

    // Example 2: Retrieve all users with pagination
    logger.info('Retrieving users with pagination...');
    
    const allUsers = await UserModel.findAll({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });

    logger.info('Retrieved users:', {
      total: allUsers.total,
      page: allUsers.page,
      totalPages: allUsers.totalPages,
      usersOnPage: allUsers.users.length
    });

    // Display user information
    allUsers.users.forEach(user => {
      console.log(`\n📋 User: ${user.firstName} ${user.lastName}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   👤 Username: ${user.username}`);
      console.log(`   ✅ Active: ${user.isActive ? 'Yes' : 'No'}`);
      console.log(`   🏷️  Roles: ${user.roles.join(', ')}`);
      console.log(`   📅 Created: ${user.createdAt.toISOString()}`);
    });

    // Example 3: Find specific users
    if (createdUsers.length > 0) {
      const firstUser = createdUsers[0];
      
      logger.info('Finding user by ID...');
      const foundUser = await UserModel.findById(firstUser.id);
      
      if (foundUser) {
        logger.info('Found user by ID:', {
          id: foundUser.id,
          username: foundUser.username
        });
      }

      logger.info('Finding user by email...');
      const foundByEmail = await UserModel.findByEmail(firstUser.email);
      
      if (foundByEmail) {
        logger.info('Found user by email:', {
          id: foundByEmail.id,
          email: foundByEmail.email
        });
      }
    }

    // Example 4: Update users
    if (createdUsers.length > 0) {
      logger.info('Updating user information...');
      
      const userToUpdate = createdUsers[0];
      const updateData = {
        firstName: 'John Updated',
        isActive: false
      };

      const updatedUser = await UserModel.update(userToUpdate.id, updateData);
      
      if (updatedUser) {
        logger.info('User updated successfully:', {
          id: updatedUser.id,
          firstName: updatedUser.firstName,
          isActive: updatedUser.isActive,
          updatedAt: updatedUser.updatedAt
        });
      }
    }

    // Example 5: Demonstrate error handling
    logger.info('Demonstrating error handling...');
    
    try {
      // Try to create user with invalid data
      await UserModel.create({
        email: 'invalid-email',
        username: 'ab', // Too short
        firstName: '',  // Empty
        lastName: 'Doe',
        password: '123' // Too weak
      });
    } catch (error) {
      logger.warn('Expected validation error caught:', {
        error: error.message
      });
    }

    try {
      // Try to find non-existent user
      const nonExistentUser = await UserModel.findById('non-existent-id');
      logger.info('Non-existent user result:', { user: nonExistentUser });
    } catch (error) {
      logger.error('Unexpected error:', { error: error.message });
    }

    // Example 6: Clean up (optional)
    logger.info('Current user count:', { count: UserModel.getCount() });
    
    // Uncomment to clean up all users
    // UserModel.clearAll();
    // logger.info('All users cleared');

    logger.info('User management example completed successfully');

  } catch (error) {
    logger.error('Example failed:', {
      error: error.message,
      stack: error.stack
    });
  }
}

/**
 * Advanced user management scenarios
 */
async function advancedUserScenarios() {
  logger.info('Running advanced user scenarios...');

  try {
    // Scenario 1: Bulk user creation with validation
    const bulkUsers = Array.from({ length: 5 }, (_, i) => ({
      email: `user${i + 1}@example.com`,
      username: `user${i + 1}`,
      firstName: `User${i + 1}`,
      lastName: 'Test',
      password: `SecurePass${i + 1}23!`
    }));

    const bulkResults = await Promise.allSettled(
      bulkUsers.map(userData => UserModel.create(userData))
    );

    const successful = bulkResults.filter(result => result.status === 'fulfilled');
    const failed = bulkResults.filter(result => result.status === 'rejected');

    logger.info('Bulk creation results:', {
      successful: successful.length,
      failed: failed.length,
      total: bulkUsers.length
    });

    // Scenario 2: Pagination through all users
    let currentPage = 1;
    const pageSize = 2;
    let totalProcessed = 0;

    while (true) {
      const result = await UserModel.findAll({
        page: currentPage,
        limit: pageSize
      });

      if (result.users.length === 0) {
        break;
      }

      logger.info(`Processing page ${currentPage}:`, {
        usersOnPage: result.users.length,
        totalPages: result.totalPages
      });

      totalProcessed += result.users.length;
      currentPage++;

      if (currentPage > result.totalPages) {
        break;
      }
    }

    logger.info('Pagination complete:', { totalProcessed });

    // Scenario 3: User statistics
    const allUsers = await UserModel.findAll({ limit: 1000 });
    const stats = {
      total: allUsers.total,
      active: allUsers.users.filter(u => u.isActive).length,
      inactive: allUsers.users.filter(u => !u.isActive).length,
      admins: allUsers.users.filter(u => u.roles.includes('admin')).length,
      regularUsers: allUsers.users.filter(u => u.roles.includes('user') && !u.roles.includes('admin')).length
    };

    logger.info('User statistics:', stats);

  } catch (error) {
    logger.error('Advanced scenarios failed:', {
      error: error.message,
      stack: error.stack
    });
  }
}

// Run the examples
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🚀 Starting User Management Examples\n');
  
  userManagementExample()
    .then(() => advancedUserScenarios())
    .then(() => {
      console.log('\n✅ All examples completed successfully!');
      console.log('\n📚 Check the logs above for detailed information.');
      console.log('📖 For more information, see API_DOCUMENTATION.md');
    })
    .catch(error => {
      console.error('\n❌ Examples failed:', error.message);
      process.exit(1);
    });
}

export { userManagementExample, advancedUserScenarios };