import { useState, useEffect, useCallback, useMemo } from 'react';
import { CustomerAttributes, CustomerFilters, CustomerCreationAttributes } from '../types/customer';

// Types for pagination and API responses
interface PaginationState {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface UseCustomersReturn {
  customers: CustomerAttributes[];
  loading: boolean;
  error: string | null;
  pagination: PaginationState;
  filters: CustomerFilters;
  searchTerm: string;

  // Actions
  fetchCustomers: () => void;
  createCustomer: (data: CustomerCreationAttributes) => Promise<void>;
  updateCustomer: (id: number, data: CustomerCreationAttributes) => Promise<void>;
  deleteCustomer: (id: number) => Promise<void>;
  setFilters: (filters: CustomerFilters) => void;
  setSearchTerm: (term: string) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
  refreshCustomers: () => void;
}

// Mock API functions - replace with real API calls
const mockApi = {
  // Simulate API delay
  delay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock customer data
  mockCustomers: [
    {
      id: 1,
      name: 'Acme Corporation',
      email: 'john.smith@acme.com',
      address: '123 Business St, Suite 100, New York, NY 10001, US',
      paymentTerms: 'Net 30',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    },
    {
      id: 2,
      name: 'TechStart Inc',
      email: 'sarah.johnson@techstart.com',
      address: '456 Innovation Ave, Floor 3, San Francisco, CA 94102, US',
      paymentTerms: 'Net 15',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-01-20')
    },
    {
      id: 3,
      name: 'Global Solutions Ltd',
      email: 'michael.chen@globalsolutions.com',
      address: '789 Enterprise Way, Building A, London, SW1A 1AA, GB',
      paymentTerms: 'Net 45',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10')
    },
    {
      id: 4,
      name: 'Design Studio Pro',
      email: 'emily.rodriguez@designstudio.com',
      address: '321 Creative Blvd, Studio 5, Los Angeles, CA 90210, US',
      paymentTerms: 'Net 30',
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-25')
    },
    {
      id: 5,
      name: 'Green Energy Co',
      email: 'david.wilson@greenenergy.com',
      address: '654 Eco Drive, Green Building, Portland, OR 97201, US',
      paymentTerms: 'Net 60',
      createdAt: new Date('2024-01-12'),
      updatedAt: new Date('2024-01-12')
    }
  ] as CustomerAttributes[],

  // Fetch customers with pagination and filters
  async fetchCustomers(params: {
    page: number;
    limit: number;
    search?: string;
    filters?: CustomerFilters;
  }): Promise<PaginatedResponse<CustomerAttributes>> {
    await mockApi.delay(800); // Simulate network delay

    let filteredCustomers = [...mockApi.mockCustomers];

    // Apply search filter
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredCustomers = filteredCustomers.filter(customer =>
        customer.name.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower)
      );
    }

    // Apply payment terms filter
    if (params.filters?.paymentTerms && params.filters.paymentTerms.length > 0) {
      filteredCustomers = filteredCustomers.filter(customer =>
        customer.paymentTerms && params.filters!.paymentTerms!.some(term =>
          typeof term === 'string' ? customer.paymentTerms === term : customer.paymentTerms === `Net ${term}`
        )
      );
    }

    // Apply date range filter
    if (params.filters?.dateFrom || params.filters?.dateTo) {
      filteredCustomers = filteredCustomers.filter(customer => {
        if (!customer.createdAt) return false;
        const customerDate = new Date(customer.createdAt);
        if (params.filters!.dateFrom && customerDate < new Date(params.filters!.dateFrom)) {
          return false;
        }
        if (params.filters!.dateTo && customerDate > new Date(params.filters!.dateTo)) {
          return false;
        }
        return true;
      });
    }

    // Calculate pagination
    const totalItems = filteredCustomers.length;
    const totalPages = Math.ceil(totalItems / params.limit);
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);

    return {
      data: paginatedCustomers,
      success: true,
      pagination: {
        page: params.page,
        limit: params.limit,
        total: totalItems,
        totalPages
      }
    };
  },

  // Create new customer
  async createCustomer(data: CustomerCreationAttributes): Promise<ApiResponse<CustomerAttributes>> {
    try {
      // Transform the data to match backend expectations
      const apiData = {
        name: data.name || 'Unknown Customer',
        email: data.email || '',
        address: data.address || undefined,
        paymentTerms: typeof data.paymentTerms === 'string' ? data.paymentTerms : `Net ${data.paymentTerms || 30}`
      };

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create customer');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  // Update existing customer
  async updateCustomer(id: number, data: CustomerCreationAttributes): Promise<ApiResponse<CustomerAttributes>> {
    try {
      // Transform the data to match backend expectations
      const apiData = {
        name: data.name || 'Unknown Customer',
        email: data.email || '',
        address: data.address || undefined,
        paymentTerms: typeof data.paymentTerms === 'string' ? data.paymentTerms : `Net ${data.paymentTerms || 30}`
      };

      const response = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update customer');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  },

  // Delete customer
  async deleteCustomer(id: number): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete customer');
      }

      return {
        data: null,
        success: true,
        message: 'Customer deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  }
};

export const useCustomers = (): UseCustomersReturn => {
  // State
  const [customers, setCustomers] = useState<CustomerAttributes[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTermState] = useState('');
  const [filters, setFiltersState] = useState<CustomerFilters>({});
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false
  });

  // Memoized pagination calculations
  const calculatedPagination = useMemo(() => ({
    ...pagination,
    hasNextPage: pagination.currentPage < pagination.totalPages,
    hasPreviousPage: pagination.currentPage > 1
  }), [pagination]);

  // Fetch customers function
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: pagination.itemsPerPage.toString(),
        search: searchTerm,
        sortBy: 'name',
        sortOrder: 'ASC'
      });

      // Add filter parameters if they exist
      if (filters.status && filters.status.length > 0) {
        params.append('status', filters.status.join(','));
      }

      const response = await fetch(`/api/customers?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const result = await response.json();

      if (result.success) {
        setCustomers(result.data);
        setPagination(prev => ({
          ...prev,
          totalPages: result.pagination?.totalPages || 1,
          totalItems: result.pagination?.total || result.data.length
        }));
      } else {
        throw new Error(result.message || 'Failed to fetch customers');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, [pagination.currentPage, pagination.itemsPerPage, searchTerm, filters]);

  // Create customer function
  const createCustomer = useCallback(async (data: CustomerCreationAttributes): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await mockApi.createCustomer(data);
      // Refresh the customer list
      await fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  // Update customer function
  const updateCustomer = useCallback(async (id: number, data: CustomerCreationAttributes): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await mockApi.updateCustomer(id, data);
      // Refresh the customer list
      await fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  // Delete customer function
  const deleteCustomer = useCallback(async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await mockApi.deleteCustomer(id);
      // Refresh the customer list
      await fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  // Set filters function
  const setFilters = useCallback((newFilters: CustomerFilters) => {
    setFiltersState(newFilters);
    setPagination(prev => ({ ...prev, currentPage: 1 })); // Reset to first page
  }, []);

  // Set search term function
  const setSearchTerm = useCallback((term: string) => {
    setSearchTermState(term);
    setPagination(prev => ({ ...prev, currentPage: 1 })); // Reset to first page
  }, []);

  // Set page function
  const setPage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  }, []);

  // Reset filters function
  const resetFilters = useCallback(() => {
    setFiltersState({});
    setSearchTermState('');
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, []);

  // Refresh customers function
  const refreshCustomers = useCallback(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Initial fetch on mount
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        fetchCustomers();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, fetchCustomers]);

  // Fetch when filters change
  useEffect(() => {
    fetchCustomers();
  }, [filters, fetchCustomers]);

  // Fetch when page changes
  useEffect(() => {
    fetchCustomers();
  }, [pagination.currentPage, fetchCustomers]);

  return {
    customers,
    loading,
    error,
    pagination: calculatedPagination,
    filters,
    searchTerm,

    // Actions
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    setFilters,
    setSearchTerm,
    setPage,
    resetFilters,
    refreshCustomers
  };
};

export default useCustomers;
