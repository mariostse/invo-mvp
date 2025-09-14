# useCustomers Custom Hook - Complete Implementation

## 🎯 Overview

The `useCustomers` custom hook is a comprehensive state management solution for customer data that provides CRUD operations, pagination, filtering, search, and real-time updates. It serves as the central data layer for all customer-related functionality in the application.

## ✅ Features Implemented

### Core Functionality
- ✅ **Customer CRUD Operations** - Create, Read, Update, Delete customers
- ✅ **Pagination Management** - Complete pagination state with navigation helpers
- ✅ **Advanced Filtering** - Multi-criteria filtering with real-time updates
- ✅ **Search Functionality** - Debounced search with instant results
- ✅ **State Management** - Centralized customer state with loading and error handling
- ✅ **Real-time Updates** - Automatic refresh after data modifications

### Advanced Features
- ✅ **Mock API Integration** - Ready-to-use mock data for development and testing
- ✅ **Optimized Performance** - Memoized calculations and efficient re-renders
- ✅ **Error Handling** - Comprehensive error management and user feedback
- ✅ **Loading States** - Visual feedback during async operations
- ✅ **Auto-refresh** - Automatic data refresh after mutations
- ✅ **Debounced Search** - Performance-optimized search with 300ms delay

## 🏗️ Hook Architecture

### Return Interface
```typescript
interface UseCustomersReturn {
  // Data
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
```

### Internal State Structure
```typescript
// Core state
const [customers, setCustomers] = useState<CustomerAttributes[]>([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// Pagination state
const [pagination, setPagination] = useState<PaginationState>({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  itemsPerPage: 10,
  hasNextPage: false,
  hasPreviousPage: false
});

// Filter and search state
const [searchTerm, setSearchTermState] = useState('');
const [filters, setFiltersState] = useState<CustomerFilters>({});
```

## 🔧 Technical Implementation

### Mock API Integration
```typescript
const mockApi = {
  // Simulate network delays
  delay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Mock customer data with realistic examples
  mockCustomers: [/* 5 sample customers */],
  
  // API functions
  fetchCustomers: async (params) => { /* implementation */ },
  createCustomer: async (data) => { /* implementation */ },
  updateCustomer: async (id, data) => { /* implementation */ },
  deleteCustomer: async (id) => { /* implementation */ }
};
```

### Pagination Logic
```typescript
// Memoized pagination calculations
const calculatedPagination = useMemo(() => ({
  ...pagination,
  hasNextPage: pagination.currentPage < pagination.totalPages,
  hasPreviousPage: pagination.currentPage > 1
}), [pagination]);

// Page navigation
const setPage = useCallback((page: number) => {
  setPagination(prev => ({ ...prev, currentPage: page }));
}, []);
```

### Filter Application
```typescript
// Apply multiple filter criteria
let filteredCustomers = [...mockApi.mockCustomers];

// Search filter
if (params.search) {
  filteredCustomers = filteredCustomers.filter(customer =>
    customer.contactPerson.toLowerCase().includes(searchLower) ||
    customer.email.toLowerCase().includes(searchLower) ||
    (customer.companyName && customer.companyName.toLowerCase().includes(searchLower))
  );
}

// Status filter
if (params.filters?.status && params.filters.status.length > 0) {
  filteredCustomers = filteredCustomers.filter(customer =>
    params.filters!.status!.includes(customer.status)
  );
}

// Country filter
if (params.filters?.country) {
  filteredCustomers = filteredCustomers.filter(customer =>
    customer.billingCountry === params.filters!.country
  );
}

// Payment terms filter
if (params.filters?.paymentTerms && params.filters.paymentTerms.length > 0) {
  filteredCustomers = filteredCustomers.filter(customer =>
    params.filters!.paymentTerms!.includes(customer.paymentTerms)
  );
}

// Date range filter
if (params.filters?.dateFrom || params.filters?.dateTo) {
  filteredCustomers = filteredCustomers.filter(customer => {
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
```

### CRUD Operations
```typescript
// Create customer
const createCustomer = useCallback(async (data: CustomerCreationAttributes): Promise<void> => {
  setLoading(true);
  setError(null);

  try {
    await mockApi.createCustomer(data);
    await fetchCustomers(); // Refresh list
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to create customer');
    throw err;
  } finally {
    setLoading(false);
  }
}, [fetchCustomers]);

// Update customer
const updateCustomer = useCallback(async (id: number, data: CustomerCreationAttributes): Promise<void> => {
  setLoading(true);
  setError(null);

  try {
    await mockApi.updateCustomer(id, data);
    await fetchCustomers(); // Refresh list
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to update customer');
    throw err;
  } finally {
    setLoading(false);
  }
}, [fetchCustomers]);

// Delete customer
const deleteCustomer = useCallback(async (id: number): Promise<void> => {
  setLoading(true);
  setError(null);

  try {
    await mockApi.deleteCustomer(id);
    await fetchCustomers(); // Refresh list
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to delete customer');
    throw err;
  } finally {
    setLoading(false);
  }
}, [fetchCustomers]);
```

## 🔄 State Management

### Effect Dependencies
```typescript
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
```

### State Updates
```typescript
// Set filters with page reset
const setFilters = useCallback((newFilters: CustomerFilters) => {
  setFiltersState(newFilters);
  setPagination(prev => ({ ...prev, currentPage: 1 })); // Reset to first page
}, []);

// Set search term with page reset
const setSearchTerm = useCallback((term: string) => {
  setSearchTermState(term);
  setPagination(prev => ({ ...prev, currentPage: 1 })); // Reset to first page
}, []);

// Reset all filters
const resetFilters = useCallback(() => {
  setFiltersState({});
  setSearchTermState('');
  setPagination(prev => ({ ...prev, currentPage: 1 }));
}, []);
```

## 📊 Data Flow

### Data Fetching Flow
1. **Hook Initialization** - Sets up initial state and fetches first page
2. **User Interaction** - User changes filters, search, or page
3. **State Update** - Hook updates internal state
4. **Effect Trigger** - useEffect detects state change
5. **API Call** - Calls mock API with current parameters
6. **Data Update** - Updates customers array and pagination
7. **UI Re-render** - Component re-renders with new data

### CRUD Operation Flow
1. **User Action** - User creates, updates, or deletes customer
2. **Hook Call** - Component calls hook action function
3. **Loading State** - Sets loading to true
4. **API Call** - Performs the operation via mock API
5. **Data Refresh** - Automatically refreshes customer list
6. **State Update** - Updates customers array with new data
7. **Loading Complete** - Sets loading to false

## 🎨 Mock Data Structure

### Sample Customer Data
```typescript
{
  id: 1,
  userId: 1,
  companyName: 'Acme Corporation',
  contactPerson: 'John Smith',
  email: 'john.smith@acme.com',
  phone: '+1-555-0123',
  website: 'https://acme.com',
  taxNumber: 'TAX123456',
  billingAddressLine1: '123 Business St',
  billingAddressLine2: 'Suite 100',
  billingCity: 'New York',
  billingState: 'NY',
  billingPostalCode: '10001',
  billingCountry: 'US',
  shippingAddressLine1: '123 Business St',
  shippingAddressLine2: 'Suite 100',
  shippingCity: 'New York',
  shippingState: 'NY',
  shippingPostalCode: '10001',
  shippingCountry: 'US',
  paymentTerms: 30,
  creditLimit: 50000,
  currency: 'USD',
  notes: 'Key client with excellent payment history',
  status: 'active',
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15')
}
```

## 📱 Performance Optimizations

### Memoization
```typescript
// Memoized pagination calculations
const calculatedPagination = useMemo(() => ({
  ...pagination,
  hasNextPage: pagination.currentPage < pagination.totalPages,
  hasPreviousPage: pagination.currentPage > 1
}), [pagination]);

// Memoized callback functions
const fetchCustomers = useCallback(async () => {
  // Implementation
}, [pagination.currentPage, pagination.itemsPerPage, searchTerm, filters]);
```

### Debounced Search
```typescript
// 300ms debounced search to prevent excessive API calls
useEffect(() => {
  const timeoutId = setTimeout(() => {
    if (searchTerm !== '') {
      fetchCustomers();
    }
  }, 300);

  return () => clearTimeout(timeoutId);
}, [searchTerm, fetchCustomers]);
```

### Efficient State Updates
```typescript
// Batch state updates to prevent unnecessary re-renders
const setFilters = useCallback((newFilters: CustomerFilters) => {
  setFiltersState(newFilters);
  setPagination(prev => ({ ...prev, currentPage: 1 }));
}, []);
```

## 🔌 Integration Points

### Component Usage
```typescript
const CustomerPage = () => {
  const {
    customers,
    loading,
    error,
    pagination,
    filters,
    searchTerm,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    setFilters,
    setSearchTerm,
    setPage,
    resetFilters,
    refreshCustomers
  } = useCustomers();

  // Component implementation
};
```

### API Replacement
```typescript
// Replace mockApi with real API calls
const realApi = {
  fetchCustomers: async (params) => {
    const response = await fetch('/api/customers', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    return response.json();
  },
  // ... other API methods
};
```

## 🧪 Testing Considerations

### Hook Testing
- **State Management** - Test all state transitions and updates
- **CRUD Operations** - Verify create, update, delete functionality
- **Filter Logic** - Test filter application and combinations
- **Pagination** - Test page navigation and state updates
- **Error Handling** - Test error states and recovery

### Mock API Testing
- **Data Consistency** - Ensure mock data matches expected structure
- **Filter Accuracy** - Verify filter logic produces correct results
- **Pagination Logic** - Test pagination calculations and edge cases
- **CRUD Operations** - Test data modification and persistence

### Integration Testing
- **Component Integration** - Test hook usage in real components
- **State Synchronization** - Verify state updates propagate correctly
- **Performance** - Test with large datasets and complex filters
- **Error Scenarios** - Test network failures and invalid data

## 🚀 Future Enhancements

### Planned Features
- **Real-time Updates** - WebSocket integration for live data
- **Offline Support** - Cache data for offline viewing
- **Advanced Caching** - Intelligent data caching strategies
- **Bulk Operations** - Batch create, update, delete operations
- **Data Export** - Export filtered results to various formats

### Technical Improvements
- **Virtual Scrolling** - Handle large datasets efficiently
- **Infinite Scroll** - Replace pagination with infinite scroll
- **Optimistic Updates** - Immediate UI updates with rollback on failure
- **Background Sync** - Sync data in background when online
- **Data Validation** - Client-side data validation before submission

## 📋 Usage Examples

### Basic Implementation
```typescript
import { useCustomers } from '../hooks/useCustomers';

const CustomerList = () => {
  const {
    customers,
    loading,
    error,
    pagination,
    fetchCustomers,
    setPage
  } = useCustomers();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {customers.map(customer => (
        <CustomerCard key={customer.id} customer={customer} />
      ))}
      
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};
```

### With Filters and Search
```typescript
const CustomerPage = () => {
  const {
    customers,
    loading,
    error,
    filters,
    searchTerm,
    setFilters,
    setSearchTerm,
    resetFilters
  } = useCustomers();

  const handleFilterChange = (newFilters: CustomerFilters) => {
    setFilters(newFilters);
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  return (
    <div>
      <CustomerFilters
        filters={filters}
        onFiltersChange={handleFilterChange}
        onReset={resetFilters}
      />
      
      <SearchInput
        value={searchTerm}
        onChange={handleSearch}
        placeholder="Search customers..."
      />
      
      <CustomerList customers={customers} loading={loading} error={error} />
    </div>
  );
};
```

### With CRUD Operations
```typescript
const CustomerManagement = () => {
  const {
    customers,
    loading,
    createCustomer,
    updateCustomer,
    deleteCustomer
  } = useCustomers();

  const handleCreate = async (data: CustomerCreationAttributes) => {
    try {
      await createCustomer(data);
      // Show success message
    } catch (error) {
      // Handle error
    }
  };

  const handleUpdate = async (id: number, data: CustomerCreationAttributes) => {
    try {
      await updateCustomer(id, data);
      // Show success message
    } catch (error) {
      // Handle error
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteCustomer(id);
        // Show success message
      } catch (error) {
        // Handle error
      }
    }
  };

  return (
    <div>
      <CreateCustomerForm onSubmit={handleCreate} />
      
      {customers.map(customer => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          onEdit={(data) => handleUpdate(customer.id, data)}
          onDelete={() => handleDelete(customer.id)}
        />
      ))}
    </div>
  );
};
```

## 🔒 Security Considerations

### Data Protection
- **Input Validation** - Validate all customer data before processing
- **XSS Prevention** - Sanitize user-generated content
- **Access Control** - Ensure user has permission to manage customer data
- **Audit Logging** - Track all customer data modifications

### API Security
- **Authentication** - Require valid user authentication
- **Authorization** - Check user permissions for operations
- **Rate Limiting** - Prevent abuse of API endpoints
- **Data Encryption** - Encrypt sensitive data in transit and at rest

## 📊 Performance Metrics

### Key Performance Indicators
- **Data Fetch Time** - Target: < 500ms for initial load
- **Filter Response Time** - Target: < 200ms for filter updates
- **CRUD Operation Time** - Target: < 300ms for mutations
- **Memory Usage** - Efficient state management and cleanup
- **Re-render Frequency** - Minimize unnecessary component updates

### Monitoring Points
- **API Response Times** - Track all API call latencies
- **State Update Frequency** - Monitor state change patterns
- **Memory Leaks** - Ensure proper cleanup on unmount
- **User Interaction Latency** - Track user action response times

## 🎯 Summary

The `useCustomers` custom hook represents a comprehensive solution for customer data management, providing:

- **Complete CRUD Operations** - Full customer lifecycle management
- **Advanced Filtering & Search** - Multi-criteria data filtering with real-time updates
- **Efficient Pagination** - Optimized pagination with navigation helpers
- **Performance Optimization** - Memoized calculations and debounced operations
- **Error Handling** - Comprehensive error management and user feedback
- **Mock API Integration** - Ready-to-use development environment
- **Extensible Architecture** - Easy to replace with real API endpoints

This hook serves as the foundation for all customer-related functionality and provides an excellent developer experience with comprehensive state management, error handling, and performance optimizations.
