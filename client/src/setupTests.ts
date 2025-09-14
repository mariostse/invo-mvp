// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent('react')
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: jest.fn(),
});

// Mock window.URL.createObjectURL
Object.defineProperty(window.URL, 'createObjectURL', {
  writable: true,
  value: jest.fn(() => 'mocked-url'),
});

// Mock window.URL.revokeObjectURL
Object.defineProperty(window.URL, 'revokeObjectURL', {
  writable: true,
  value: jest.fn(),
});

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalConsoleError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: componentWillReceiveProps') ||
        args[0].includes('Warning: componentWillUpdate'))
    ) {
      return;
    }
    originalConsoleWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Global test utilities
global.testUtils = {
  // Mock customer data
  mockCustomer: {
    id: 'customer-1',
    companyName: 'Test Company Inc',
    contactName: 'John Doe',
    email: 'john@testcompany.com',
    phone: '+1-555-0123',
    website: 'https://testcompany.com',
    address: {
      street: '123 Test St',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'United States'
    },
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },

  // Mock invoice data
  mockInvoice: {
    id: 'invoice-1',
    invoiceNumber: 'INV-2024-001',
    customerId: 'customer-1',
    issueDate: '2024-01-01',
    dueDate: '2024-01-31',
    status: 'draft',
    paymentStatus: 'pending',
    currency: 'USD',
    subtotal: 1000.00,
    discount: 0.00,
    tax: 100.00,
    total: 1100.00,
    notes: 'Test invoice notes',
    terms: 'Net 30',
    lineItems: [
      {
        id: 'item-1',
        description: 'Test Service 1',
        quantity: 5,
        unitPrice: 100.00,
        discount: 0.00,
        tax: 10.00,
        total: 550.00
      },
      {
        id: 'item-2',
        description: 'Test Service 2',
        quantity: 3,
        unitPrice: 150.00,
        discount: 0.00,
        tax: 15.00,
        total: 495.00
      }
    ]
  },

  // Mock user data
  mockUser: {
    id: 'user-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    companyName: 'Test Company',
    role: 'user',
    status: 'active'
  },

  // Helper function to create mock data with overrides
  createMockData: (baseData: any, overrides: any = {}) => ({
    ...baseData,
    ...overrides
  }),

  // Helper function to wait for async operations
  waitFor: (ms: number = 0) => new Promise(resolve => setTimeout(resolve, ms)),

  // Helper function to mock API responses
  mockApiResponse: (data: any, status: number = 200) => ({
    data,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: {},
    config: {}
  })
};

// Extend expect matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toHaveTextContent: (text: string) => R;
      toBeInTheDocument: () => R;
      toHaveClass: (className: string) => R;
      toHaveAttribute: (attr: string, value?: string) => R;
      toHaveValue: (value: string | number) => R;
      toBeChecked: () => R;
      toBeDisabled: () => R;
      toBeEnabled: () => R;
      toBeEmpty: () => R;
      toBeEmptyDOMElement: () => R;
      toBePartiallyChecked: () => R;
      toBeRequired: () => R;
      toBeValid: () => R;
      toBeVisible: () => R;
      toContainElement: (element: Element | null) => R;
      toContainHTML: (html: string) => R;
      toHaveAccessibleDescription: (description: string) => R;
      toHaveAccessibleName: (name: string) => R;
      toHaveDisplayValue: (value: string | string[]) => R;
      toHaveFormValues: (expectedValues: Record<string, any>) => R;
      toHaveStyle: (css: string | Record<string, any>) => R;
      toHaveFocus: () => R;
    }
  }
}
