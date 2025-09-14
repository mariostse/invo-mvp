// Customer-related types for the client application

export interface CustomerAttributes {
  id: number;
  name: string;
  email: string;
  address?: string;
  paymentTerms?: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  notes?: string;

  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

// Address interface for structured addresses
export interface CustomerAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface CustomerFilters {
  search?: string;
  status?: string[];
  country?: string;
  paymentTerms?: number[];
  dateFrom?: string | Date;
  dateTo?: string | Date;
}

export interface CustomerFormData {
  id?: number;
  userId?: number;
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  website?: string;
  taxNumber?: string;

  // Billing address fields
  billingAddress?: string;
  billingAddressLine1?: string;
  billingAddressLine2?: string;
  billingCity?: string;
  billingState?: string;
  billingPostalCode?: string;
  billingCountry?: string;

  // Business details
  paymentTerms?: number;
  creditLimit?: number;
  currency?: string;
  notes?: string;
  status?: 'active' | 'inactive' | 'archived';
}

export interface CustomerCreationAttributes extends Omit<CustomerAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {
  // Creation-specific fields can be added here if needed
}

// Additional types needed by various components
export interface CustomerBulkOperation {
  type: 'delete' | 'export' | 'archive' | 'activate' | 'status_update';
  operation?: 'delete' | 'export' | 'archive' | 'activate' | 'status_update'; // For backward compatibility
  customerIds: number[];
  data?: any;
}

export interface CustomerExportOptions {
  format: 'csv' | 'xlsx' | 'pdf';
  fields: string[];
  includeArchived: boolean;
}
