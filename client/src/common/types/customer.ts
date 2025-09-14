export interface CustomerAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface CustomerAttributes {
  id: number;
  userId: number;
  
  // Company Information
  companyName?: string;
  contactPerson: string;
  email: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  
  // Addresses
  billingAddress?: CustomerAddress;
  shippingAddress?: CustomerAddress;
  
  // Business Settings
  paymentTerms: number; // days
  creditLimit?: number;
  currency: string;
  notes?: string;
  status: 'active' | 'inactive' | 'archived';
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CustomerCreationAttributes extends Omit<CustomerAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

export interface CustomerFilters {
  search?: string;
  status?: string;
  currency?: string;
  paymentTerms?: number;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface CustomerSortParams {
  sortBy?: 'companyName' | 'contactPerson' | 'email' | 'status' | 'createdAt' | 'updatedAt';
  sortOrder?: 'ASC' | 'DESC';
}

export interface CustomerPaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface CustomerListResponse {
  success: boolean;
  data: CustomerAttributes[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  message?: string;
}

export interface CustomerExportOptions {
  format: 'pdf' | 'excel' | 'csv' | 'json';
  filters?: CustomerFilters;
  includeFields?: (keyof CustomerAttributes)[];
}

export interface CustomerBulkOperation {
  customerIds: number[];
  operation: 'delete' | 'status_update' | 'export';
  data?: any;
}
