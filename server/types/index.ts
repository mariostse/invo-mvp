// Export all model interfaces for use throughout the application
export type { UserAttributes, UserCreationAttributes } from '../models/User';
export type { CustomerAttributes, CustomerCreationAttributes } from '../models/Customer';
export type { InvoiceAttributes, InvoiceCreationAttributes, InvoiceStatus, PaymentStatus, InvoiceCalculations, InvoiceDuplicationOptions } from '../models/Invoice';
export type { InvoiceItemAttributes, InvoiceItemCreationAttributes } from '../models/InvoiceItem';
export type { PaymentAttributes, PaymentCreationAttributes } from '../models/Payment';

// Common types used across the application
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface FilterParams {
  search?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Business logic types
export interface InvoiceCalculation {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountDue: number;
}

export interface CustomerSummary {
  id: number;
  companyName?: string;
  contactPerson: string;
  email: string;
  totalInvoices: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  lastInvoiceDate?: Date;
}

export interface DashboardStats {
  totalCustomers: number;
  totalInvoices: number;
  totalRevenue: number;
  outstandingAmount: number;
  overdueInvoices: number;
  recentActivity: Array<{
    type: 'invoice_created' | 'invoice_paid' | 'payment_received' | 'customer_added';
    description: string;
    date: Date;
    amount?: number;
  }>;
}

// Invoice-specific types
export interface InvoiceFilters extends FilterParams {
  status?: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
  paymentStatus?: 'unpaid' | 'partially_paid' | 'paid' | 'refunded';
  customerId?: number;
  userId?: number;
  currency?: string;
  amountMin?: number;
  amountMax?: number;
  overdue?: boolean;
}

export interface InvoiceSortParams extends SortParams {
  sortBy?: 'invoiceNumber' | 'issueDate' | 'dueDate' | 'totalAmount' | 'amountDue' | 'status' | 'customerName' | 'createdAt';
}

export interface InvoicePaginationParams extends PaginationParams {
  includeItems?: boolean;
  includeCustomer?: boolean;
  includePayments?: boolean;
}

export interface InvoiceListResponse {
  invoices: InvoiceAttributes[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalAmount: number;
    totalPaid: number;
    totalDue: number;
    overdueCount: number;
    draftCount: number;
    sentCount: number;
  };
}
