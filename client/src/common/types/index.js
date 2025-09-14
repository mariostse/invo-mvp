// Common type definitions for the application
// Note: This is JavaScript, but provides clear structure for data models

// User types
export const USER_TYPES = {
  ADMIN: 'admin',
  USER: 'user',
  MANAGER: 'manager',
};

// Invoice status types
export const INVOICE_STATUS_TYPES = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
  PARTIALLY_PAID: 'partially_paid',
};

// Payment status types
export const PAYMENT_STATUS_TYPES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};

// Payment method types
export const PAYMENT_METHOD_TYPES = {
  BANK_TRANSFER: 'bank_transfer',
  CREDIT_CARD: 'credit_card',
  CASH: 'cash',
  CHECK: 'check',
  PAYPAL: 'paypal',
  STRIPE: 'stripe',
  APPLE_PAY: 'apple_pay',
  GOOGLE_PAY: 'google_pay',
};

// Currency types
export const CURRENCY_TYPES = {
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

// Date range types
export const DATE_RANGE_TYPES = {
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  THIS_WEEK: 'this_week',
  LAST_WEEK: 'last_week',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  THIS_QUARTER: 'this_quarter',
  LAST_QUARTER: 'last_quarter',
  THIS_YEAR: 'this_year',
  LAST_YEAR: 'last_year',
  CUSTOM: 'custom',
};

// Sort order types
export const SORT_ORDER_TYPES = {
  ASC: 'asc',
  DESC: 'desc',
};

// Filter types
export const FILTER_TYPES = {
  EQUALS: 'equals',
  NOT_EQUALS: 'not_equals',
  CONTAINS: 'contains',
  NOT_CONTAINS: 'not_contains',
  GREATER_THAN: 'greater_than',
  LESS_THAN: 'less_than',
  GREATER_THAN_OR_EQUAL: 'greater_than_or_equal',
  LESS_THAN_OR_EQUAL: 'less_than_or_equal',
  BETWEEN: 'between',
  IN: 'in',
  NOT_IN: 'not_in',
  IS_NULL: 'is_null',
  IS_NOT_NULL: 'is_not_null',
};

// Export format types
export const EXPORT_FORMAT_TYPES = {
  PDF: 'pdf',
  EXCEL: 'excel',
  CSV: 'csv',
  JSON: 'json',
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Theme types
export const THEME_TYPES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

// Language types
export const LANGUAGE_TYPES = {
  EN: 'en',
  ES: 'es',
  FR: 'fr',
  DE: 'de',
  IT: 'it',
  PT: 'pt',
  RU: 'ru',
  ZH: 'zh',
  JA: 'ja',
  KO: 'ko',
};

// Timezone types
export const TIMEZONE_TYPES = {
  UTC: 'UTC',
  GMT: 'GMT',
  EST: 'EST',
  CST: 'CST',
  MST: 'MST',
  PST: 'PST',
  BST: 'BST',
  CET: 'CET',
  EET: 'EET',
  JST: 'JST',
  AEST: 'AEST',
  AWST: 'AWST',
};
