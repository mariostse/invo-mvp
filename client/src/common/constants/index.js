// Application constants

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    VALIDATE: '/api/auth/validate',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
  },
  USERS: {
    PROFILE: '/api/users/profile',
    CHANGE_PASSWORD: '/api/users/change-password',
  },
  INVOICES: {
    LIST: '/api/invoices',
    CREATE: '/api/invoices',
    DETAIL: (id) => `/api/invoices/${id}`,
    UPDATE: (id) => `/api/invoices/${id}`,
    DELETE: (id) => `/api/invoices/${id}`,
  },
  CUSTOMERS: {
    LIST: '/api/customers',
    CREATE: '/api/customers',
    DETAIL: (id) => `/api/customers/${id}`,
    UPDATE: (id) => `/api/customers/${id}`,
    DELETE: (id) => `/api/customers/${id}`,
  },
  PAYMENTS: {
    LIST: '/api/payments',
    CREATE: '/api/payments',
    DETAIL: (id) => `/api/payments/${id}`,
    UPDATE: (id) => `/api/payments/${id}`,
    DELETE: (id) => `/api/payments/${id}`,
  },
  REPORTS: {
    DASHBOARD: '/api/reports/dashboard',
    DASHBOARD_SUMMARY: '/api/reports/dashboard-summary',
    AGING: '/api/reports/aging',
    MONTHLY_DATA: '/api/reports/monthly-data',
    EXPORT: (type) => `/api/reports/export/${type}`,
  },
};

// Invoice Statuses
export const INVOICE_STATUSES = {
  DRAFT: 'Draft',
  SENT: 'Sent',
  PAID: 'Paid',
  OVERDUE: 'Overdue',
  CANCELLED: 'Cancelled',
};

// Payment Methods
export const PAYMENT_METHODS = {
  BANK_TRANSFER: 'Bank Transfer',
  CREDIT_CARD: 'Credit Card',
  CASH: 'Cash',
  CHECK: 'Check',
  PAYPAL: 'PayPal',
  STRIPE: 'Stripe',
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  SHORT: 'MM/dd/yyyy',
  LONG: 'MMMM dd, yyyy',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 15,
  MAX_PAGE_SIZE: 100,
  PAGE_SIZE_OPTIONS: [10, 15, 25, 50, 100],
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  SIDEBAR_COLLAPSED: 'sidebarCollapsed',
  SELECTED_CURRENCY: 'selectedCurrency',
  USER_PREFERENCES: 'userPreferences',
};

// Currency Codes
export const CURRENCY_CODES = {
  GBP: 'GBP',
  USD: 'USD',
  EUR: 'EUR',
  CAD: 'CAD',
  AUD: 'AUD',
  JPY: 'JPY',
  CHF: 'CHF',
  SEK: 'SEK',
  NOK: 'NOK',
  DKK: 'DKK',
};

// Theme Colors
export const COLORS = {
  PRIMARY: '#96ff01',
  SECONDARY: '#0DC44A',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#3B82F6',
};

// Animation Durations
export const ANIMATION_DURATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 800,
};

// Breakpoints
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};
