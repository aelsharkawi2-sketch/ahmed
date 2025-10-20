# Comprehensive API Documentation

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication](#authentication)
4. [API Reference](#api-reference)
   - [Users API](#users-api)
   - [Products API](#products-api)
5. [Models](#models)
6. [Components](#components)
7. [Utilities](#utilities)
8. [Error Handling](#error-handling)
9. [Examples](#examples)
10. [SDK Usage](#sdk-usage)

## Overview

This comprehensive API documentation provides detailed information about all public APIs, functions, and components in the system. The API follows RESTful principles and returns JSON responses.

### Base URL
```
https://api.example.com/v1
```

### API Version
Current version: `v1.0.0`

### Content Type
All requests and responses use `application/json` content type.

## Getting Started

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/api-example.git

# Install dependencies
npm install

# Start the server
npm start
```

### Quick Start Example

```javascript
// Basic API usage
const response = await fetch('/api/users', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-token-here'
  }
});

const users = await response.json();
console.log('Users:', users);
```

## Authentication

### API Key Authentication

Include your API key in the request headers:

```http
Authorization: Bearer YOUR_API_KEY
```

### JWT Authentication

For user-specific operations, use JWT tokens:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Example Authentication

```javascript
// Login to get JWT token
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { token } = await loginResponse.json();

// Use token for authenticated requests
const userResponse = await fetch('/api/users/me', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## API Reference

### Users API

The Users API allows you to manage user accounts, including creation, retrieval, updating, and deletion.

#### Base Endpoint
```
/api/users
```

#### Get All Users

**GET** `/api/users`

Retrieves a paginated list of all users in the system.

**Query Parameters:**
- `page` (number, optional): Page number for pagination (default: 1)
- `limit` (number, optional): Number of users per page (default: 10, max: 100)
- `sortBy` (string, optional): Field to sort by (default: "createdAt")
- `sortOrder` (string, optional): Sort order "asc" or "desc" (default: "desc")

**Example Request:**
```bash
curl -X GET "https://api.example.com/v1/api/users?page=1&limit=5&sortBy=email&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Example Response:**
```json
{
  "users": [
    {
      "id": "user-1634567890123-abc123def",
      "email": "john@example.com",
      "username": "johndoe",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2023-06-15T10:30:00.000Z",
      "updatedAt": "2023-06-15T10:30:00.000Z",
      "isActive": true,
      "roles": ["user"]
    }
  ],
  "total": 1,
  "page": 1,
  "totalPages": 1
}
```

**Response Codes:**
- `200 OK`: Success
- `400 Bad Request`: Invalid query parameters
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

#### Get User by ID

**GET** `/api/users/{id}`

Retrieves a specific user by their unique identifier.

**Path Parameters:**
- `id` (string, required): User's unique identifier

**Example Request:**
```bash
curl -X GET "https://api.example.com/v1/api/users/user-1634567890123-abc123def" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Example Response:**
```json
{
  "id": "user-1634567890123-abc123def",
  "email": "john@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "createdAt": "2023-06-15T10:30:00.000Z",
  "updatedAt": "2023-06-15T10:30:00.000Z",
  "isActive": true,
  "roles": ["user"]
}
```

**Response Codes:**
- `200 OK`: Success
- `404 Not Found`: User not found
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

#### Create New User

**POST** `/api/users`

Creates a new user account with the provided information.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "firstName": "First",
  "lastName": "Last",
  "password": "SecurePass123!"
}
```

**Field Validation:**
- `email`: Valid email address (required, unique)
- `username`: 3-30 alphanumeric characters (required, unique)
- `firstName`: 1-50 characters (required)
- `lastName`: 1-50 characters (required)
- `password`: Minimum 8 characters with uppercase, lowercase, number, and special character (required)

**Example Request:**
```bash
curl -X POST "https://api.example.com/v1/api/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "email": "john@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "password": "SecurePass123!"
  }'
```

**Example Response:**
```json
{
  "id": "user-1634567890123-abc123def",
  "email": "john@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "createdAt": "2023-06-15T10:30:00.000Z",
  "updatedAt": "2023-06-15T10:30:00.000Z",
  "isActive": true,
  "roles": ["user"]
}
```

**Response Codes:**
- `201 Created`: User created successfully
- `400 Bad Request`: Validation error or user already exists
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

#### Update User

**PUT** `/api/users/{id}`

Updates an existing user's information. Only provided fields will be updated.

**Path Parameters:**
- `id` (string, required): User's unique identifier

**Request Body (all fields optional):**
```json
{
  "email": "newemail@example.com",
  "username": "newusername",
  "firstName": "NewFirst",
  "lastName": "NewLast",
  "isActive": false
}
```

**Example Request:**
```bash
curl -X PUT "https://api.example.com/v1/api/users/user-1634567890123-abc123def" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"email": "john.doe@example.com", "isActive": false}'
```

**Example Response:**
```json
{
  "id": "user-1634567890123-abc123def",
  "email": "john.doe@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "createdAt": "2023-06-15T10:30:00.000Z",
  "updatedAt": "2023-06-15T11:45:00.000Z",
  "isActive": false,
  "roles": ["user"]
}
```

**Response Codes:**
- `200 OK`: User updated successfully
- `400 Bad Request`: Validation error
- `404 Not Found`: User not found
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

#### Delete User

**DELETE** `/api/users/{id}`

Permanently deletes a user account from the system.

**Path Parameters:**
- `id` (string, required): User's unique identifier

**Example Request:**
```bash
curl -X DELETE "https://api.example.com/v1/api/users/user-1634567890123-abc123def" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Example Response:**
```json
{
  "message": "User deleted successfully"
}
```

**Response Codes:**
- `200 OK`: User deleted successfully
- `404 Not Found`: User not found
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

### Products API

#### Base Endpoint
```
/api/products
```

#### Get All Products

**GET** `/api/products`

Retrieves a paginated list of all products.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10, max: 100)
- `category` (string, optional): Filter by category
- `minPrice` (number, optional): Minimum price filter
- `maxPrice` (number, optional): Maximum price filter
- `search` (string, optional): Search in product name and description

**Example Request:**
```bash
curl -X GET "https://api.example.com/v1/api/products?category=electronics&minPrice=100&maxPrice=1000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Models

### User Model

The User model represents a user account in the system.

#### Properties

| Property | Type | Description | Required | Validation |
|----------|------|-------------|----------|------------|
| id | string | Unique identifier | Yes | Auto-generated |
| email | string | Email address | Yes | Valid email format, unique |
| username | string | Username | Yes | 3-30 alphanumeric characters, unique |
| firstName | string | First name | Yes | 1-50 characters |
| lastName | string | Last name | Yes | 1-50 characters |
| createdAt | Date | Creation timestamp | Yes | Auto-generated |
| updatedAt | Date | Last update timestamp | Yes | Auto-updated |
| isActive | boolean | Account status | Yes | Default: true |
| roles | string[] | User roles | Yes | Default: ["user"] |

#### Methods

##### `UserModel.create(userData)`

Creates a new user with validation.

**Parameters:**
- `userData` (CreateUserInput): User data for creation

**Returns:** Promise<User>

**Example:**
```javascript
const user = await UserModel.create({
  email: 'john@example.com',
  username: 'johndoe',
  firstName: 'John',
  lastName: 'Doe',
  password: 'SecurePass123!'
});
```

##### `UserModel.findById(id)`

Finds a user by ID.

**Parameters:**
- `id` (string): User ID

**Returns:** Promise<User|null>

**Example:**
```javascript
const user = await UserModel.findById('user-123');
if (user) {
  console.log(`Found user: ${user.username}`);
}
```

##### `UserModel.findAll(options)`

Gets all users with pagination.

**Parameters:**
- `options` (object): Query options
  - `page` (number): Page number (default: 1)
  - `limit` (number): Items per page (default: 10)
  - `sortBy` (string): Sort field (default: 'createdAt')
  - `sortOrder` (string): Sort order (default: 'desc')

**Returns:** Promise<{users: User[], total: number, page: number, totalPages: number}>

**Example:**
```javascript
const result = await UserModel.findAll({ page: 2, limit: 5 });
console.log(`Found ${result.users.length} users on page ${result.page}`);
```

## Components

### UserCard Component

A reusable component for displaying user information in a card format.

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| user | User | Yes | - | User object to display |
| showActions | boolean | No | true | Whether to show action buttons |
| onEdit | Function | No | - | Edit button callback |
| onDelete | Function | No | - | Delete button callback |
| onView | Function | No | - | View button callback |
| className | string | No | '' | Additional CSS classes |
| style | object | No | {} | Inline styles |

#### Usage Examples

##### Basic Usage
```javascript
const user = {
  id: 'user-123',
  email: 'john@example.com',
  username: 'johndoe',
  firstName: 'John',
  lastName: 'Doe',
  isActive: true,
  roles: ['user', 'admin']
};

const userCard = new UserCard({ user });
document.getElementById('container').innerHTML = userCard.render();
```

##### With Action Handlers
```javascript
const userCard = new UserCard({
  user: user,
  onEdit: (user) => {
    console.log('Edit user:', user.id);
    // Open edit modal or navigate to edit page
  },
  onDelete: (user) => {
    console.log('Delete user:', user.id);
    // Show confirmation and delete user
  },
  onView: (user) => {
    console.log('View user:', user.id);
    // Navigate to user detail page
  }
});
```

##### Without Action Buttons
```javascript
const userCard = new UserCard({
  user: user,
  showActions: false
});
```

##### With Custom Styling
```javascript
const userCard = new UserCard({
  user: user,
  className: 'custom-card shadow-lg',
  style: { 
    maxWidth: '300px',
    margin: '10px'
  }
});
```

#### Methods

##### `render()`
Renders the component HTML.

**Returns:** string - HTML string

##### `update(newProps)`
Updates component with new props.

**Parameters:**
- `newProps` (Partial<UserCardProps>): New properties

##### `destroy()`
Destroys the component and cleans up.

#### Styling

Include the component styles:

```javascript
// Add styles to your page
const styleElement = document.createElement('style');
styleElement.textContent = UserCard.getStyles();
document.head.appendChild(styleElement);
```

## Utilities

### Logger Utility

A comprehensive logging utility with multiple levels and formatting options.

#### Basic Usage

```javascript
import { logger, LogLevel } from './utils/logger.js';

// Log at different levels
logger.info('Application started');
logger.warn('This is a warning');
logger.error('An error occurred', { userId: '123' });
logger.debug('Debug information');
```

#### Creating Custom Logger

```javascript
import { Logger, LogLevel } from './utils/logger.js';

const customLogger = new Logger({
  level: LogLevel.DEBUG,
  timestamp: true,
  colors: true,
  format: 'json'
});

customLogger.info('Custom logger message');
```

#### Child Logger with Context

```javascript
const requestLogger = logger.child({ requestId: 'req-123' });
requestLogger.info('Processing request'); // Will include requestId
```

### Validation Utility

Comprehensive validation utilities for common data types.

#### Email Validation

```javascript
import { Validator } from './utils/validation.js';

// Basic email validation
const result = Validator.email('user@example.com');
if (result.isValid) {
  console.log('Valid email:', result.value);
} else {
  console.log('Errors:', result.errors);
}

// With options
const result2 = Validator.email('user@spam.com', {
  blockedDomains: ['spam.com', 'temp.com']
});
```

#### Password Validation

```javascript
// Basic password validation
const result = Validator.password('SecurePass123!');

// Custom requirements
const result2 = Validator.password('mypass', {
  minLength: 6,
  requireUppercase: false,
  requireSpecialChars: false
});
```

#### Object Validation

```javascript
const userValidator = Validator.object({
  email: (value) => Validator.email(value),
  age: (value) => Validator.number(value, { min: 18, max: 120 }),
  name: (value) => Validator.string(value, { minLength: 2, maxLength: 50 })
});

const result = userValidator({
  email: 'user@example.com',
  age: 25,
  name: 'John Doe'
});
```

#### Array Validation

```javascript
const emailListValidator = Validator.array(
  (email) => Validator.email(email),
  { minLength: 1, maxLength: 10 }
);

const result = emailListValidator([
  'user1@example.com',
  'user2@example.com'
]);
```

## Error Handling

### Error Response Format

All API errors follow a consistent format:

```json
{
  "success": false,
  "error": "Error message",
  "requestId": "req-123456789"
}
```

### HTTP Status Codes

| Code | Description | When Used |
|------|-------------|-----------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation errors, malformed requests |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 422 | Unprocessable Entity | Semantic validation errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server errors |

### Custom Error Classes

```javascript
import { AppError } from './middleware/errorHandler.js';

// Throw custom errors
throw new AppError('User not found', 404);
throw new AppError('Invalid input data', 400);
```

### Error Handling in Client Code

```javascript
async function fetchUser(id) {
  try {
    const response = await fetch(`/api/users/${id}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Request failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch user:', error.message);
    throw error;
  }
}
```

## Examples

### Complete User Management Example

```javascript
class UserManager {
  constructor(apiBaseUrl, token) {
    this.apiBaseUrl = apiBaseUrl;
    this.token = token;
  }

  async createUser(userData) {
    const response = await fetch(`${this.apiBaseUrl}/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  }

  async getUsers(options = {}) {
    const params = new URLSearchParams(options);
    const response = await fetch(`${this.apiBaseUrl}/api/users?${params}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  }

  async updateUser(id, updateData) {
    const response = await fetch(`${this.apiBaseUrl}/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  }

  async deleteUser(id) {
    const response = await fetch(`${this.apiBaseUrl}/api/users/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  }
}

// Usage
const userManager = new UserManager('https://api.example.com/v1', 'your-token');

try {
  // Create a new user
  const newUser = await userManager.createUser({
    email: 'jane@example.com',
    username: 'janedoe',
    firstName: 'Jane',
    lastName: 'Doe',
    password: 'SecurePass123!'
  });
  console.log('Created user:', newUser);

  // Get all users
  const users = await userManager.getUsers({ page: 1, limit: 10 });
  console.log('Users:', users);

  // Update user
  const updatedUser = await userManager.updateUser(newUser.id, {
    firstName: 'Jane Updated'
  });
  console.log('Updated user:', updatedUser);

} catch (error) {
  console.error('Error:', error.message);
}
```

### User Interface Example

```html
<!DOCTYPE html>
<html>
<head>
  <title>User Management</title>
  <style id="user-card-styles"></style>
</head>
<body>
  <div id="user-list"></div>
  
  <script type="module">
    import { UserCard } from './src/components/UserCard.js';
    
    // Add component styles
    document.getElementById('user-card-styles').textContent = UserCard.getStyles();
    
    // Sample users
    const users = [
      {
        id: 'user-1',
        email: 'john@example.com',
        username: 'johndoe',
        firstName: 'John',
        lastName: 'Doe',
        isActive: true,
        roles: ['user', 'admin']
      },
      {
        id: 'user-2',
        email: 'jane@example.com',
        username: 'janedoe',
        firstName: 'Jane',
        lastName: 'Doe',
        isActive: false,
        roles: ['user']
      }
    ];
    
    // Render user cards
    const userListContainer = document.getElementById('user-list');
    
    users.forEach(user => {
      const userCard = new UserCard({
        user,
        onEdit: (user) => alert(`Edit user: ${user.username}`),
        onDelete: (user) => {
          if (confirm(`Delete user ${user.username}?`)) {
            alert(`Deleted user: ${user.username}`);
          }
        },
        onView: (user) => alert(`View user: ${user.username}`)
      });
      
      userListContainer.innerHTML += userCard.render();
    });
  </script>
</body>
</html>
```

## SDK Usage

### JavaScript/Node.js SDK

```javascript
// Install the SDK
npm install @yourorg/api-sdk

// Import and use
import { ApiClient } from '@yourorg/api-sdk';

const client = new ApiClient({
  baseUrl: 'https://api.example.com/v1',
  apiKey: 'your-api-key'
});

// Use the SDK
const users = await client.users.list({ page: 1, limit: 10 });
const user = await client.users.create({
  email: 'user@example.com',
  username: 'username',
  firstName: 'First',
  lastName: 'Last',
  password: 'password123'
});
```

### Python SDK

```python
# Install the SDK
pip install yourorg-api-sdk

# Import and use
from yourorg_api import ApiClient

client = ApiClient(
    base_url='https://api.example.com/v1',
    api_key='your-api-key'
)

# Use the SDK
users = client.users.list(page=1, limit=10)
user = client.users.create({
    'email': 'user@example.com',
    'username': 'username',
    'firstName': 'First',
    'lastName': 'Last',
    'password': 'password123'
})
```

### cURL Examples

```bash
# Get all users
curl -X GET "https://api.example.com/v1/api/users" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create a user
curl -X POST "https://api.example.com/v1/api/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "email": "user@example.com",
    "username": "username",
    "firstName": "First",
    "lastName": "Last",
    "password": "SecurePass123!"
  }'

# Update a user
curl -X PUT "https://api.example.com/v1/api/users/user-123" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"firstName": "Updated Name"}'

# Delete a user
curl -X DELETE "https://api.example.com/v1/api/users/user-123" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Support

For questions, issues, or feature requests:

- **Documentation**: [https://docs.example.com](https://docs.example.com)
- **GitHub Issues**: [https://github.com/yourorg/api-example/issues](https://github.com/yourorg/api-example/issues)
- **Email Support**: support@example.com
- **Community Forum**: [https://community.example.com](https://community.example.com)

## Changelog

### v1.0.0 (2023-06-15)
- Initial API release
- Users API with full CRUD operations
- Comprehensive validation and error handling
- User card component
- Logger and validation utilities

---

*Last updated: June 15, 2023*