# Frontend Testing Suite Documentation

## Overview

This document provides comprehensive information about the frontend testing suite for the Invoice Management System. The testing suite covers React component testing, user interactions, accessibility, responsive behavior, and performance testing using Jest and React Testing Library.

## Testing Structure

### Configuration Files
- **`jest.config.js`**: Jest configuration with React Testing Library support
- **`src/setupTests.ts`**: Global test setup with custom matchers and utilities
- **`package.json`**: Test scripts and dependencies

### Test Categories
- **Component Tests**: Individual React component testing
- **Integration Tests**: Component interaction testing
- **User Interaction Tests**: User behavior and accessibility testing
- **Responsive Tests**: Mobile and desktop layout testing
- **Performance Tests**: Component rendering and update performance

## Test Coverage

### Customer Management Components

#### CustomerList Component (`tests/CustomerList.test.tsx`)
- ✅ **Rendering with data**: Customer list display, empty states, pagination info
- ✅ **Search functionality**: Search input, filtering, results count
- ✅ **Filtering**: Filter chips, individual filter removal, clear all filters
- ✅ **Sorting**: Sort dropdown, sort order indicators, sort option selection
- ✅ **Pagination**: Page navigation, button states, page number selection
- ✅ **CRUD operations**: Create, edit, view, delete, bulk operations
- ✅ **Error states**: API errors, field-specific errors, network errors
- ✅ **Loading states**: Loading spinners, skeleton loading, disabled interactions
- ✅ **Responsive behavior**: Mobile/desktop layouts, window resize handling
- ✅ **Accessibility**: ARIA labels, keyboard navigation, screen reader support

#### CustomerForm Component (`tests/CustomerForm.test.tsx`)
- ✅ **Form rendering**: Create/edit modes, form sections, required field indicators
- ✅ **Form validation**: Required fields, format validation, field length validation
- ✅ **Form submission**: Create/update operations, loading states, success callbacks
- ✅ **Form fields**: Input types, placeholders, maxLength, select options
- ✅ **Address section**: Address fields, field population, validation
- ✅ **Form interactions**: Section expansion, character counts, help text
- ✅ **Form state management**: Reset, cancel, unsaved changes handling
- ✅ **Error handling**: API errors, field-specific errors, retry functionality
- ✅ **Responsive behavior**: Mobile/desktop layouts, navigation handling
- ✅ **Accessibility**: ARIA labels, keyboard navigation, focus management

### Invoice Creation Components

#### InvoiceDesigner Component (`tests/InvoiceDesigner.test.tsx`)
- ✅ **Invoice creation flow**: Multi-step form, progress indicators, step navigation
- ✅ **Line item management**: Add, update, remove, reorder line items
- ✅ **Real-time calculations**: Totals, discounts, taxes, line item calculations
- ✅ **Auto-save functionality**: Auto-save indicators, last saved time, unsaved changes
- ✅ **Customer selection**: Customer selector, auto-population, validation
- ✅ **Form validation**: Required fields, field validation, invoice validation
- ✅ **Responsive behavior**: Split view, tabbed interface, mobile navigation
- ✅ **Keyboard shortcuts**: Save, add line item, help display
- ✅ **Error handling**: API errors, validation errors, network errors
- ✅ **Loading states**: Loading spinners, disabled inputs, saving states
- ✅ **Accessibility**: ARIA labels, keyboard navigation, focus management

#### LineItemsTable Component (`tests/LineItemsTable.test.tsx`)
- ✅ **Table rendering**: Headers, line items, empty states, currency display
- ✅ **Line item management**: Add, remove, confirmation dialogs, reordering
- ✅ **Inline editing**: Edit mode, save/cancel, field validation
- ✅ **Real-time calculations**: Totals, discounts, taxes, zero/negative values
- ✅ **Tax and discount options**: Tax toggles, discount types, percentage calculations
- ✅ **Keyboard navigation**: Tab navigation, Enter/Escape keys, focus management
- ✅ **Responsive behavior**: Mobile/desktop layouts, mobile cards, resize handling
- ✅ **Loading and error states**: Loading spinners, error messages, retry buttons
- ✅ **Accessibility**: ARIA labels, screen reader support, dynamic announcements
- ✅ **Performance optimizations**: Memoization, large datasets, debounced inputs

## Running Tests

### Prerequisites
- Node.js 18+ and npm 8+
- All dependencies installed (`npm install`)
- React Testing Library and Jest configured

### Commands
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- CustomerList.test.tsx

# Run tests matching pattern
npm test -- -t "CustomerList"

# Run tests in verbose mode
npm test -- --verbose

# Update snapshots
npm test -- --updateSnapshot
```

### Test Scripts
```json
{
  "scripts": {
    "test": "react-scripts test",
    "test:watch": "react-scripts test --watch",
    "test:coverage": "react-scripts test --coverage --watchAll=false",
    "test:ci": "react-scripts test --ci --coverage --watchAll=false",
    "test:debug": "react-scripts test --inspect-brk --runInBand"
  }
}
```

## Test Utilities and Setup

### Global Test Utilities
```typescript
// Available in global.testUtils
global.testUtils = {
  // Mock data
  mockCustomer: { /* customer data */ },
  mockInvoice: { /* invoice data */ },
  mockUser: { /* user data */ },
  
  // Helper functions
  createMockData: (baseData, overrides) => { /* create mock data */ },
  waitFor: (ms) => { /* wait for async operations */ },
  mockApiResponse: (data, status) => { /* mock API responses */ }
};
```

### Custom Jest Matchers
```typescript
// Extended expect matchers
expect(element).toHaveTextContent(text);
expect(element).toBeInTheDocument();
expect(element).toHaveClass(className);
expect(element).toHaveAttribute(attr, value);
expect(element).toHaveValue(value);
expect(element).toBeChecked();
expect(element).toBeDisabled();
expect(element).toHaveFocus();
```

### Mock Setup
```typescript
// Component mocks
jest.mock('../hooks/useCustomers', () => ({
  useCustomers: () => mockUseCustomers
}));

// Hook mocks
jest.mock('react-hook-form', () => ({
  useForm: () => mockUseForm
}));

// Library mocks
jest.mock('@dnd-kit/sortable', () => ({
  useSortable: () => mockUseSortable
}));
```

## Testing Best Practices

### Component Testing
- **Test behavior, not implementation**: Focus on what the component does, not how it does it
- **Use semantic queries**: Prefer `getByRole`, `getByLabelText` over `getByTestId`
- **Test user interactions**: Use `userEvent` for realistic user behavior
- **Test accessibility**: Ensure proper ARIA labels, keyboard navigation, screen reader support

### Test Organization
- **Describe blocks**: Group related tests logically
- **Test naming**: Use descriptive test names that explain the scenario
- **Setup/teardown**: Use `beforeEach` for common setup
- **Mock isolation**: Clear mocks between tests

### User Interaction Testing
```typescript
// Setup user event
const user = userEvent.setup();

// Simulate user interactions
await user.click(button);
await user.type(input, 'text');
await user.keyboard('{Enter}');
await user.tab();
```

### Async Testing
```typescript
// Wait for async operations
await waitFor(() => {
  expect(element).toBeInTheDocument();
});

// Wait for specific time
await global.testUtils.waitFor(100);
```

## Coverage Requirements

### Minimum Coverage Thresholds
- **Global**: 80% for all metrics
- **Components**: 85% for branches, functions, lines, statements
- **Pages**: 80% for all metrics
- **Hooks**: 90% for all metrics
- **Utils**: 90% for all metrics

### Coverage Reports
- **HTML Report**: `coverage/lcov-report/index.html`
- **LCOV Report**: `coverage/lcov.info`
- **Console Output**: Summary in terminal
- **JUnit XML**: `coverage/junit.xml` for CI/CD integration

## Responsive Testing

### Screen Size Testing
```typescript
// Mock mobile view
Object.defineProperty(window, 'innerWidth', {
  writable: true,
  configurable: true,
  value: 768,
});

// Mock desktop view
Object.defineProperty(window, 'innerWidth', {
  writable: true,
  configurable: true,
  value: 1024,
});

// Test window resize events
window.dispatchEvent(new Event('resize'));
```

### Layout Testing
- **Mobile layouts**: Test mobile-optimized interfaces
- **Desktop layouts**: Test desktop interfaces
- **Responsive behavior**: Test layout changes on resize
- **Touch interactions**: Test mobile-specific interactions

## Accessibility Testing

### ARIA Testing
```typescript
// Test ARIA labels
expect(screen.getByLabelText('Company Name')).toBeInTheDocument();

// Test ARIA roles
expect(screen.getByRole('button', { name: 'Create Customer' })).toBeInTheDocument();

// Test ARIA attributes
expect(element).toHaveAttribute('aria-describedby', helpText.id);
```

### Keyboard Navigation
```typescript
// Test tab navigation
await user.tab();
expect(nextElement).toHaveFocus();

// Test keyboard shortcuts
await user.keyboard('{Control>}s{/Control}');
```

### Screen Reader Support
```typescript
// Test dynamic announcements
expect(element).toHaveAttribute('aria-live', 'polite');

// Test focus management
expect(element).toHaveFocus();
```

## Performance Testing

### Component Performance
```typescript
// Test large datasets
const manyItems = Array.from({ length: 100 }, (_, index) => ({
  id: `item-${index}`,
  // ... item data
}));

// Test rendering performance
render(<Component items={manyItems} />);
expect(screen.getByText('Item 99')).toBeInTheDocument();
```

### Memory Usage
```typescript
// Test memory efficiency
const { rerender } = render(<Component />);
rerender(<Component />);

// Should not cause memory leaks
expect(screen.getByText('Content')).toBeInTheDocument();
```

## Error Handling Testing

### API Error Testing
```typescript
// Mock API errors
mockUseCustomers.error = 'Failed to fetch customers';

// Test error display
expect(screen.getByText('Failed to fetch customers')).toBeInTheDocument();
expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
```

### Validation Error Testing
```typescript
// Mock validation errors
mockUseForm.formState.errors = {
  companyName: { type: 'required', message: 'Company name is required' }
};

// Test error display
expect(screen.getByText('Company name is required')).toBeInTheDocument();
```

### Network Error Testing
```typescript
// Mock network errors
mockUseCustomers.error = 'Network error';

// Test error message
expect(screen.getByText('Network error')).toBeInTheDocument();
expect(screen.getByText('Please check your connection and try again')).toBeInTheDocument();
```

## Continuous Integration

### CI/CD Pipeline
```yaml
# Example GitHub Actions workflow
- name: Run Frontend Tests
  run: |
    cd client
    npm run test:ci
```

### Pre-commit Hooks
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run test:ci"
    }
  }
}
```

### Coverage Enforcement
- **Fail on low coverage**: CI fails if coverage drops below thresholds
- **Coverage trends**: Monitor coverage over time
- **Quality gates**: Enforce minimum coverage in pull requests

## Troubleshooting

### Common Issues

#### Test Environment Setup
```bash
# Clear Jest cache
npm test -- --clearCache

# Reset test environment
rm -rf node_modules/.cache
npm install
```

#### Mock Issues
```typescript
// Ensure mocks are properly set up
jest.clearAllMocks();
jest.resetAllMocks();

// Check mock implementation
expect(mockFunction).toHaveBeenCalledWith(expectedArgs);
```

#### Async Testing Issues
```typescript
// Increase timeout for slow tests
it('should complete long operation', async () => {
  // Test implementation
}, 10000);

// Use proper async/await
await waitFor(() => {
  expect(element).toBeInTheDocument();
});
```

#### Component Rendering Issues
```typescript
// Check component props
console.log('Component props:', component.props);

// Verify mock data
console.log('Mock data:', mockData);
```

### Debug Mode
```bash
# Run tests in debug mode
npm run test:debug

# Use console.log for debugging
console.log('Test data:', testData);
```

## Future Enhancements

### Planned Improvements
- **Visual Regression Testing**: Automated UI component visual testing
- **E2E Testing**: Complete user journey testing with Cypress or Playwright
- **Performance Testing**: Automated performance regression testing
- **Accessibility Testing**: Automated accessibility compliance testing
- **Storybook Integration**: Component testing with Storybook

### Test Infrastructure
- **Test Data Factories**: More sophisticated test data generation
- **Test Utilities**: Enhanced testing utilities and helpers
- **Mock Services**: Comprehensive mock service layer
- **Test Coverage**: Expanded test coverage for all components

## Contributing to Tests

### Adding New Tests
1. **Follow naming convention**: `*.test.tsx` for test files
2. **Use test utilities**: Leverage `global.testUtils` for common operations
3. **Maintain isolation**: Ensure tests don't interfere with each other
4. **Add coverage**: Aim for 100% coverage of new functionality

### Test Review Process
- **Coverage check**: Ensure new code has adequate test coverage
- **Code review**: Tests should be reviewed alongside implementation
- **Performance**: Tests should run efficiently
- **Maintainability**: Tests should be easy to understand and maintain

---

For questions or issues with the frontend testing suite, please refer to the project documentation or create an issue in the project repository.
