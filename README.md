# Comprehensive API Documentation Example

A complete example project demonstrating best practices for API documentation, including detailed documentation for all public APIs, functions, and components.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run tests
npm test

# Generate documentation
npm run docs
```

## 📚 Documentation

- **[Complete API Documentation](./API_DOCUMENTATION.md)** - Comprehensive guide to all APIs, components, and utilities
- **[JSDoc Documentation](./docs/)** - Auto-generated code documentation
- **[Examples](./examples/)** - Practical usage examples

## 🏗️ Project Structure

```
├── src/
│   ├── index.js              # Main application entry point
│   ├── models/               # Data models with validation
│   │   └── User.js          # User model with business logic
│   ├── routes/               # API route handlers
│   │   └── userRoutes.js    # User API endpoints
│   ├── components/           # Reusable UI components
│   │   └── UserCard.js      # User display component
│   ├── middleware/           # Express middleware
│   │   ├── asyncHandler.js  # Async error handling
│   │   └── errorHandler.js  # Global error handling
│   └── utils/               # Utility functions
│       ├── logger.js        # Logging utility
│       └── validation.js    # Validation utilities
├── docs/                    # Generated documentation
├── examples/                # Usage examples
├── tests/                   # Test files
└── API_DOCUMENTATION.md     # Main documentation file
```

## 🔧 Features

### APIs
- **RESTful User API** with full CRUD operations
- **Comprehensive validation** with detailed error messages
- **Pagination and sorting** for list endpoints
- **Consistent error handling** across all endpoints

### Components
- **UserCard Component** - Reusable user display component
- **Responsive design** with modern styling
- **Action callbacks** for user interactions
- **Accessibility support** with proper ARIA labels

### Utilities
- **Logger** - Multi-level logging with formatting options
- **Validator** - Comprehensive validation for common data types
- **Error Handler** - Centralized error handling with proper HTTP status codes

## 📖 API Overview

### User Management API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/users` | GET | Get all users with pagination |
| `/api/users/:id` | GET | Get user by ID |
| `/api/users` | POST | Create new user |
| `/api/users/:id` | PUT | Update user |
| `/api/users/:id` | DELETE | Delete user |

### Example Usage

```javascript
// Get all users
const response = await fetch('/api/users?page=1&limit=10');
const { users, total, page, totalPages } = await response.json();

// Create a new user
const newUser = await fetch('/api/users', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    username: 'username',
    firstName: 'First',
    lastName: 'Last',
    password: 'SecurePass123!'
  })
});
```

## 🧩 Component Usage

### UserCard Component

```javascript
import { UserCard } from './src/components/UserCard.js';

const user = {
  id: 'user-123',
  email: 'john@example.com',
  username: 'johndoe',
  firstName: 'John',
  lastName: 'Doe',
  isActive: true,
  roles: ['user', 'admin']
};

const userCard = new UserCard({
  user,
  onEdit: (user) => console.log('Edit:', user.id),
  onDelete: (user) => console.log('Delete:', user.id),
  onView: (user) => console.log('View:', user.id)
});

document.getElementById('container').innerHTML = userCard.render();
```

## 🛠️ Utilities

### Logger

```javascript
import { logger } from './src/utils/logger.js';

logger.info('Application started');
logger.warn('Warning message', { context: 'additional data' });
logger.error('Error occurred', { error: errorObject });
```

### Validation

```javascript
import { Validator } from './src/utils/validation.js';

// Validate email
const emailResult = Validator.email('user@example.com');
if (emailResult.isValid) {
  console.log('Valid email:', emailResult.value);
}

// Validate password
const passwordResult = Validator.password('SecurePass123!');

// Validate objects
const userValidator = Validator.object({
  email: (value) => Validator.email(value),
  age: (value) => Validator.number(value, { min: 18, max: 120 })
});
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testNamePattern="User"
```

## 📝 Documentation Generation

This project uses JSDoc for automatic code documentation generation:

```bash
# Generate documentation
npm run docs

# Serve documentation locally
npm run docs:serve
```

## 🚀 Deployment

### Environment Variables

```bash
# Server configuration
PORT=3000
NODE_ENV=production

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Database (if using)
DATABASE_URL=mongodb://localhost:27017/myapp

# Authentication
JWT_SECRET=your-secret-key
API_KEY=your-api-key
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow JSDoc commenting standards
- Write comprehensive tests for new features
- Update documentation for API changes
- Use consistent error handling patterns
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Issues**: [GitHub Issues](https://github.com/yourorg/api-example/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourorg/api-example/discussions)

## 📊 API Status

| Service | Status | Uptime |
|---------|--------|--------|
| Users API | ✅ Operational | 99.9% |
| Authentication | ✅ Operational | 99.8% |
| Documentation | ✅ Operational | 100% |

---

**Built with ❤️ for comprehensive API documentation**