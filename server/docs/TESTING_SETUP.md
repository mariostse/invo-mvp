# Testing Infrastructure Setup Guide

## Quick Start

This guide will help you set up and run the comprehensive testing suite for the Invoice Management System.

## Prerequisites

### Required Software
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **npm 8+** - Comes with Node.js
- **Git** - For version control

### Verify Installation
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 8.x.x or higher
git --version     # Should show git version
```

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd invo
```

### 2. Install Dependencies
```bash
cd server
npm install
```

### 3. Environment Setup
Create a `.env.test` file in the server directory:
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_test
DB_USER=test_user
DB_PASS=test_pass

# JWT Configuration
JWT_SECRET=your-test-secret-key
JWT_EXPIRES_IN=1h

# Email Configuration (for testing)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=test
SMTP_PASS=test
```

## Running Tests

### Option 1: Enhanced Test Runner Scripts (Recommended)

#### Windows PowerShell
```powershell
# Navigate to server directory
cd server

# Run all tests with performance monitoring
.\scripts\run-tests.ps1 all -Performance

# Run specific test categories
.\scripts\run-tests.ps1 unit -Verbose
.\scripts\run-tests.ps1 services
.\scripts\run-tests.ps1 controllers
.\scripts\run-tests.ps1 middleware

# Run tests in parallel mode
.\scripts\run-tests.ps1 parallel

# Run stress tests
.\scripts\run-tests.ps1 stress -Performance

# Run specific test file
.\scripts\run-tests.ps1 file tests/customers.test.ts

# Run tests matching pattern
.\scripts\run-tests.ps1 pattern "Customer"

# Clean test artifacts
.\scripts\run-tests.ps1 clean
```

#### Windows Command Prompt
```cmd
# Navigate to server directory
cd server

# Run all tests
scripts\run-tests.bat all

# Run unit tests
scripts\run-tests.bat unit

# Run with coverage
scripts\run-tests.bat coverage
```

#### Linux/macOS
```bash
# Navigate to server directory
cd server

# Make script executable (first time only)
chmod +x scripts/run-tests.sh

# Run all tests
./scripts/run-tests.sh all

# Run unit tests
./scripts/run-tests.sh unit

# Run with coverage
./scripts/run-tests.sh coverage
```

### Option 2: NPM Scripts

```bash
# Navigate to server directory
cd server

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests for CI/CD
npm run test:ci

# Run tests in debug mode
npm run test:debug

# Type checking
npm run type-check

# Linting
npm run lint
npm run lint:fix
```

## Test Categories

### 1. Unit Tests
- **Services**: Business logic, calculations, email, templates
- **Controllers**: API endpoint logic, validation, authorization
- **Middleware**: Authentication, role-based access control
- **Utilities**: Helper functions, formatters, validators

### 2. Integration Tests
- **API Endpoints**: Full request/response cycle
- **Database Operations**: Real database interactions
- **External Services**: Email, file system, third-party APIs

### 3. Performance Tests
- **Load Testing**: Large datasets, concurrent operations
- **Memory Testing**: Memory leaks, garbage collection
- **Stress Testing**: Repeated execution, performance degradation

## Test Coverage

### Current Coverage
- **Backend**: 80%+ (branches, functions, lines, statements)
- **Frontend**: 80%+ (components, hooks, utilities)

### Coverage Reports
After running tests with coverage, view reports at:
- **HTML Report**: `coverage/lcov-report/index.html`
- **LCOV Report**: `coverage/lcov.info`
- **JSON Report**: `coverage/coverage-summary.json`

## Test Data Management

### Automatic Setup
- **Database**: In-memory SQLite for testing
- **Mocks**: External dependencies automatically mocked
- **Cleanup**: Data isolated between tests

### Test Utilities
```typescript
// Available globally in tests
global.testUtils.generateTestToken(userId, role)
global.testUtils.createTestUser(overrides)
global.testUtils.createTestCustomer(overrides)
global.testUtils.createTestInvoice(overrides)
global.testUtils.createTestLineItem(overrides)
```

## Advanced Features

### 1. Performance Monitoring
```powershell
# Enable performance monitoring
.\scripts\run-tests.ps1 all -Performance

# Run stress tests
.\scripts\run-tests.ps1 stress -Performance
```

### 2. Debug Mode
```bash
# Run tests in debug mode
npm run test:debug

# Or use the script
.\scripts\run-tests.ps1 debug
```

### 3. Parallel Execution
```powershell
# Run tests in parallel
.\scripts\run-tests.ps1 parallel
```

### 4. Pattern Matching
```powershell
# Run tests matching pattern
.\scripts\run-tests.ps1 pattern "Customer"
.\scripts\run-tests.ps1 pattern "Invoice.*create"
```

## Troubleshooting

### Common Issues

#### 1. Node.js Not Found
```bash
# Install Node.js from https://nodejs.org/
# Verify installation
node --version
npm --version
```

#### 2. Dependencies Not Installed
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Clear npm cache if needed
npm cache clean --force
```

#### 3. Test Failures
```bash
# Clear Jest cache
npx jest --clearCache

# Run tests with verbose output
npm test -- --verbose

# Check test database configuration
# Verify .env.test file exists and is correct
```

#### 4. Performance Issues
```bash
# Run tests with performance monitoring
.\scripts\run-tests.ps1 all -Performance

# Check memory usage
npm test -- --detectMemoryLeaks

# Run stress tests
.\scripts\run-tests.ps1 stress
```

#### 5. Coverage Issues
```bash
# Generate coverage report
npm run test:coverage

# Check coverage thresholds
# Verify jest.config.js configuration
# Ensure all source files are included
```

### Debug Mode
```bash
# Enable debug mode
npm run test:debug

# Run specific test with debugging
npm test -- --testNamePattern="test name" --runInBand --detectOpenHandles
```

### Verbose Output
```bash
# Enable verbose Jest output
npm test -- --verbose

# Show console output
npm test -- --silent=false
```

## Continuous Integration

### GitHub Actions
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:ci
      - run: npm run type-check
      - run: npm run lint
```

### Pre-commit Hooks
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run lint && npm run type-check",
      "pre-push": "npm run test:ci"
    }
  }
}
```

## Test Development

### Adding New Tests

1. **Create Test File**
   ```bash
   # Backend tests
   touch tests/services/newService.test.ts
   
   # Frontend tests
   touch client/src/tests/NewComponent.test.tsx
   ```

2. **Follow Naming Convention**
   ```typescript
   // tests/services/newService.test.ts
   import { NewService } from '../../services/NewService';
   
   describe('NewService', () => {
     it('should perform expected behavior', async () => {
       // Test implementation
     });
   });
   ```

3. **Use Test Utilities**
   ```typescript
   beforeEach(() => {
     // Setup test data
     const testData = global.testUtils.createTestData();
   });
   
   afterEach(() => {
     // Cleanup
     global.testUtils.cleanupTestData();
   });
   ```

### Test Best Practices

1. **AAA Pattern**: Arrange, Act, Assert
2. **Test Isolation**: No shared state between tests
3. **Meaningful Names**: Describe what the test validates
4. **Coverage**: Aim for 100% coverage of new code
5. **Performance**: Tests should run quickly

## Monitoring and Reporting

### Performance Metrics
- **Execution Time**: Test suite completion time
- **Memory Usage**: Memory consumption during tests
- **Coverage Trends**: Coverage changes over time
- **Test Count**: Number of tests and their status

### Reports Generated
- **Test Results**: Pass/fail status for all tests
- **Coverage Reports**: Detailed coverage analysis
- **Performance Reports**: Execution time and resource usage
- **JUnit Reports**: CI/CD integration format

## Support and Resources

### Documentation
- **Testing README**: `docs/TESTING_README.md`
- **API Documentation**: Generated from code comments
- **Component Documentation**: Storybook (if configured)

### Community
- **GitHub Issues**: Report bugs and request features
- **Discussions**: Ask questions and share solutions
- **Contributing Guide**: How to contribute to the project

### Tools and References
- **Jest**: https://jestjs.io/
- **React Testing Library**: https://testing-library.com/
- **TypeScript**: https://www.typescriptlang.org/
- **Node.js**: https://nodejs.org/

---

## Quick Reference

### Essential Commands
```bash
# Run all tests
.\scripts\run-tests.ps1 all

# Run unit tests
.\scripts\run-tests.ps1 unit

# Run with coverage
.\scripts\run-tests.ps1 coverage

# Clean artifacts
.\scripts\run-tests.ps1 clean

# Help
.\scripts\run-tests.ps1 help
```

### File Locations
- **Tests**: `tests/` directory
- **Configuration**: `jest.config.js`, `package.json`
- **Setup**: `tests/setup.ts`
- **Scripts**: `scripts/` directory
- **Documentation**: `docs/` directory

### Environment Variables
- **Test Environment**: `NODE_ENV=test`
- **Performance**: `JEST_ENABLE_PERFORMANCE=true`
- **CI Mode**: `CI=true`

---

*Last updated: January 2024*
*For issues or questions, please create a GitHub issue or refer to the documentation.*
