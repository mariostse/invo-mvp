# Testing Documentation

## Overview

This document provides comprehensive information about the testing infrastructure for the Invoice Management System. The testing suite covers both backend (Node.js/Express) and frontend (React) components with extensive test coverage and automated testing capabilities.

## Testing Structure

### Configuration Files

- **`jest.config.js`** - Main Jest configuration with TypeScript support, coverage thresholds, and performance optimizations
- **`package.json`** - Test scripts and dependencies
- **`tests/setup.ts`** - Global test setup with database configuration and utilities

### Test Categories

#### Backend Tests (`server/tests/`)

1. **API Tests**
   - `customers.test.ts` - Customer CRUD operations, pagination, filtering, search, sorting, bulk operations
   - `invoices.test.ts` - Invoice management, line items, status transitions, calculations, authorization

2. **Service Tests** (`tests/services/`)
   - `calculationService.test.ts` - Financial calculations, edge cases, performance validation
   - `invoiceTemplateService.test.ts` - Template loading, rendering, customization, file management
   - `emailService.test.ts` - Email sending, templates, error handling, security validation

3. **Controller Tests** (`tests/controllers/`)
   - `invoiceController.test.ts` - Business logic, validation, authorization, error handling

4. **Middleware Tests** (`tests/middleware/`)
   - `auth.test.ts` - JWT verification, role-based access control, security validation

#### Frontend Tests (`client/src/tests/`)

1. **Component Tests**
   - `CustomerList.test.tsx` - Rendering, interactions, responsive behavior, accessibility
   - `InvoiceEditor.test.tsx` - Form management, real-time calculations, auto-save, validation
   - `CustomerForm.test.tsx` - Form validation, state management, error handling

2. **Setup Files**
   - `setupTests.ts` - Global test configuration, mocks, utilities

## Test Coverage Requirements

### Backend Coverage (80% minimum)

#### Customer API
- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ Pagination and filtering
- ✅ Search functionality
- ✅ Sorting and ordering
- ✅ Bulk operations (bulk delete, bulk update)
- ✅ Validation and error handling
- ✅ Authorization and user isolation
- ✅ Database error handling
- ✅ Edge cases (long names, special characters)

#### Invoice API
- ✅ CRUD operations with line items
- ✅ Status transitions and restrictions
- ✅ Invoice numbering and uniqueness
- ✅ Financial calculations accuracy
- ✅ Customer validation and relationships
- ✅ Authorization and access control
- ✅ Bulk operations and batch processing
- ✅ Error handling and validation
- ✅ Performance with large datasets

#### Calculation Service
- ✅ Line item calculations (subtotal, discount, tax, total)
- ✅ Invoice-level calculations
- ✅ Discount applications (percentage, fixed, 100%)
- ✅ Tax calculations and rounding
- ✅ Edge cases (zero amounts, negative values)
- ✅ Performance with large numbers
- ✅ Currency handling and formatting

#### Template Service
- ✅ Built-in template loading
- ✅ Custom template management
- ✅ Template rendering with Handlebars
- ✅ Customization options
- ✅ File system operations
- ✅ Error handling and validation
- ✅ Performance optimization

#### Email Service
- ✅ Email sending and delivery
- ✅ Template generation
- ✅ Attachment handling
- ✅ SMTP configuration
- ✅ Error handling and retry logic
- ✅ Security validation
- ✅ Performance monitoring

#### Authentication Middleware
- ✅ JWT token verification
- ✅ Role-based access control
- ✅ User status validation
- ✅ Error handling and security
- ✅ Performance optimization
- ✅ Concurrent request handling

### Frontend Coverage (80% minimum)

#### Customer Management
- ✅ List rendering and pagination
- ✅ Search and filtering
- ✅ CRUD operations
- ✅ Form validation
- ✅ Responsive behavior
- ✅ Accessibility features

#### Invoice Management
- ✅ Editor functionality
- ✅ Real-time calculations
- ✅ Auto-save features
- ✅ Template selection
- ✅ Form validation
- ✅ Responsive design

## Running Tests

### Prerequisites

- Node.js 18+ and npm 8+
- TypeScript compiler
- All dependencies installed (`npm install`)

### Test Runner Scripts

#### PowerShell (Windows)
```powershell
# Run all tests with performance monitoring
.\scripts\run-tests.ps1 all -Performance

# Run unit tests with verbose output
.\scripts\run-tests.ps1 unit -Verbose

# Run specific test categories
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
```

#### Bash (Linux/macOS)
```bash
# Run all tests
./scripts/run-tests.sh all

# Run unit tests
./scripts/run-tests.sh unit

# Run with coverage
./scripts/run-tests.sh coverage
```

#### Batch (Windows)
```batch
# Run all tests
scripts\run-tests.bat all

# Run unit tests
scripts\run-tests.bat unit
```

### NPM Scripts

```bash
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

### Environment Variables

```bash
# Test environment
NODE_ENV=test

# Enable performance monitoring
JEST_ENABLE_PERFORMANCE=true

# CI/CD mode
CI=true

# Database configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_test
DB_USER=test_user
DB_PASS=test_pass
```

## Test Data Management

### Setup and Teardown

- **Global Setup**: Database connection, schema creation
- **Per-Test Setup**: Test data creation, mock setup
- **Per-Test Cleanup**: Data isolation, mock restoration
- **Global Teardown**: Database cleanup, connection closure

### Test Utilities

```typescript
// Available in global.testUtils
generateTestToken(userId, role)
createTestUser(overrides)
createTestCustomer(overrides)
createTestInvoice(overrides)
createTestLineItem(overrides)
cleanupTestData()
setupTestDatabase()
teardownTestDatabase()
```

### Mock Data

- **Customers**: Company information, contact details, addresses
- **Invoices**: Financial data, line items, status information
- **Users**: Authentication data, roles, permissions
- **Line Items**: Product descriptions, quantities, pricing

## Coverage Requirements

### Backend Coverage Thresholds

```javascript
coverageThreshold: {
  global: {
    branches: 80,      // Decision points
    functions: 80,     // Function definitions
    lines: 80,         // Code lines
    statements: 80     // Executable statements
  }
}
```

### Frontend Coverage Thresholds

```javascript
coverageThreshold: {
  global: {
    branches: 80,      // Conditional logic
    functions: 80,     // Component functions
    lines: 80,         // JSX and logic
    statements: 80     // Executable code
  }
}
```

## Testing Best Practices

### Test Organization

1. **Describe blocks** for feature groups
2. **It blocks** for individual test cases
3. **BeforeEach/AfterEach** for test setup/cleanup
4. **Meaningful test names** that describe behavior

### Test Structure (AAA Pattern)

```typescript
describe('Feature', () => {
  it('should behave correctly', async () => {
    // Arrange - Setup test data and mocks
    const mockData = createMockData();
    
    // Act - Execute the function being tested
    const result = await functionUnderTest(mockData);
    
    // Assert - Verify the expected outcome
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });
});
```

### Mocking Strategy

1. **External Dependencies**: Database, APIs, file system
2. **Internal Services**: Business logic, utilities
3. **Time-based Functions**: Date, timers, intervals
4. **Random Functions**: UUIDs, hashes, IDs

### Error Testing

1. **Happy Path**: Normal operation scenarios
2. **Error Cases**: Exception handling, validation errors
3. **Edge Cases**: Boundary conditions, extreme values
4. **Network Issues**: Timeouts, connection failures

### Performance Testing

1. **Load Testing**: Large datasets, concurrent operations
2. **Memory Testing**: Memory leaks, garbage collection
3. **Response Time**: API latency, rendering performance
4. **Scalability**: Performance with increasing load

## Continuous Integration

### CI/CD Pipeline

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
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run lint && npm run type-check",
      "pre-push": "npm run test:ci"
    }
  }
}
```

### Coverage Reporting

- **HTML Reports**: Detailed coverage analysis
- **LCOV Reports**: CI/CD integration
- **JSON Reports**: Programmatic access
- **Console Output**: Real-time feedback

## Troubleshooting

### Common Issues

#### Test Failures
1. **Database Connection**: Check test database configuration
2. **Mock Issues**: Verify mock setup and restoration
3. **Async Operations**: Ensure proper await/async usage
4. **Environment Variables**: Verify test environment setup

#### Performance Issues
1. **Memory Leaks**: Check for unmocked timers/intervals
2. **Slow Tests**: Optimize test setup/teardown
3. **Database Queries**: Use test database with minimal data

#### Coverage Issues
1. **Low Coverage**: Add tests for uncovered code paths
2. **False Negatives**: Check for ignored files/patterns
3. **Threshold Failures**: Improve test quality or adjust thresholds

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

## Performance Testing

### Load Testing

```bash
# Run stress tests
npm run test:stress

# Performance monitoring
npm test -- --enablePerformanceMonitoring
```

### Memory Testing

```bash
# Memory leak detection
npm test -- --detectMemoryLeaks

# Heap snapshots
npm test -- --heapSnapshots
```

### Benchmark Testing

```bash
# Run benchmarks
npm run test:benchmark

# Performance regression testing
npm run test:performance
```

## Security Testing

### Authentication Testing

1. **JWT Validation**: Token verification, expiration handling
2. **Role-based Access**: Permission checking, authorization
3. **Session Management**: Token refresh, logout handling

### Input Validation

1. **SQL Injection**: Database query safety
2. **XSS Prevention**: HTML sanitization
3. **CSRF Protection**: Token validation
4. **Rate Limiting**: Request throttling

### Data Protection

1. **Sensitive Data**: API key masking, error sanitization
2. **Access Control**: User isolation, data privacy
3. **Audit Logging**: Security event tracking

## Future Enhancements

### Planned Features

1. **Visual Regression Testing**: UI consistency validation
2. **API Contract Testing**: OpenAPI specification validation
3. **End-to-End Testing**: Full user journey testing
4. **Performance Regression**: Automated performance monitoring
5. **Security Testing**: Automated vulnerability scanning

### Integration Testing

1. **Database Integration**: Real database testing
2. **External API Testing**: Third-party service integration
3. **File System Testing**: Actual file operations
4. **Network Testing**: Real HTTP requests

### Advanced Features

1. **Test Parallelization**: Concurrent test execution
2. **Test Caching**: Intelligent test result caching
3. **Test Generation**: Automated test case generation
4. **Mutation Testing**: Code quality validation

## Contributing

### Adding New Tests

1. **Follow naming conventions**: `*.test.ts` for backend, `*.test.tsx` for frontend
2. **Use appropriate test categories**: Unit, integration, or end-to-end
3. **Maintain coverage thresholds**: Ensure new code is properly tested
4. **Update documentation**: Document new test patterns and utilities

### Test Review Process

1. **Code Review**: Ensure test quality and coverage
2. **Performance Review**: Check for performance impact
3. **Coverage Review**: Verify coverage requirements are met
4. **Documentation Review**: Update testing documentation

### Reporting Issues

1. **Test Failures**: Include error messages and stack traces
2. **Performance Issues**: Provide timing and resource usage data
3. **Coverage Issues**: Include coverage reports and analysis
4. **Feature Requests**: Describe desired testing capabilities

## Resources

### Documentation

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [TypeScript Testing](https://www.typescriptlang.org/docs/handbook/testing.html)

### Tools

- **Jest**: JavaScript testing framework
- **React Testing Library**: React component testing
- **Supertest**: HTTP assertion library
- **Faker**: Test data generation
- **Jest JUnit**: Test result reporting

### Community

- **Jest Community**: GitHub discussions and issues
- **Testing Library**: Community guidelines and best practices
- **Node.js Testing**: Community testing patterns and examples

---

*Last updated: January 2024*
*Maintained by: Development Team*
