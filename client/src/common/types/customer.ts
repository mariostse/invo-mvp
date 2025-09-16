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
  name: string;
  email: string;
  address?: string;
  paymentTerms?: string;
  
  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CustomerCreationAttributes extends Omit<CustomerAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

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
