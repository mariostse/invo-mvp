import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { customerService } from '../features/customers/services/customerService';

// Action types
const SET_LOADING = 'SET_LOADING';
const SET_ERROR = 'SET_ERROR';
const SET_CUSTOMERS = 'SET_CUSTOMERS';
const SET_PAGINATION = 'SET_PAGINATION';
const ADD_CUSTOMER = 'ADD_CUSTOMER';
const UPDATE_CUSTOMER = 'UPDATE_CUSTOMER';
const DELETE_CUSTOMER = 'DELETE_CUSTOMER';
const SET_SEARCH = 'SET_SEARCH';
const SET_SORT = 'SET_SORT';

// Initial state
const initialState = {
  customers: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPrevPage: false
  },
  search: '',
  sortBy: 'name',
  sortOrder: 'ASC'
};

// Reducer
const customerReducer = (state, action) => {
  switch (action.type) {
    case SET_LOADING:
      return { ...state, loading: action.payload };
    case SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    case SET_CUSTOMERS:
      return { ...state, customers: action.payload, loading: false, error: null };
    case SET_PAGINATION:
      return { ...state, pagination: action.payload };
    case ADD_CUSTOMER:
      return { ...state, customers: [action.payload, ...state.customers] };
    case UPDATE_CUSTOMER:
      return {
        ...state,
        customers: state.customers.map(customer =>
          customer.id === action.payload.id ? action.payload : customer
        )
      };
    case DELETE_CUSTOMER:
      return {
        ...state,
        customers: state.customers.filter(customer => customer.id !== action.payload)
      };
    case SET_SEARCH:
      return { ...state, search: action.payload, pagination: { ...state.pagination, currentPage: 1 } };
    case SET_SORT:
      return { ...state, sortBy: action.payload.sortBy, sortOrder: action.payload.sortOrder };
    default:
      return state;
  }
};

// Create context
const CustomerContext = createContext();

// Provider component
export const CustomerProvider = ({ children }) => {
  const [state, dispatch] = useReducer(customerReducer, initialState);

  // Fetch customers with pagination, search, and sorting
  const fetchCustomers = useCallback(async (page = 1, limit = 10) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      
      const filters = {
        page,
        limit,
        search: state.search,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder
      };

      const response = await customerService.getCustomers(filters);
      
      if (response.success) {
        dispatch({ type: SET_CUSTOMERS, payload: response.data });
        dispatch({ type: SET_PAGINATION, payload: response.pagination });
      } else {
        throw new Error(response.message || 'Failed to fetch customers');
      }
    } catch (error) {
      dispatch({ type: SET_ERROR, payload: error.message });
    }
  }, [state.search, state.sortBy, state.sortOrder]);

  // Get customer by ID
  const getCustomer = async (id) => {
    try {
      const response = await customerService.getCustomer(id);
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch customer');
      }
    } catch (error) {
      throw error;
    }
  };

  // Create customer
  const createCustomer = async (customerData) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      
      // Transform frontend form data into backend's expected shape
      const buildAddress = () => {
        const parts = [];
        if (customerData.billingAddressLine1) parts.push(customerData.billingAddressLine1);
        if (customerData.billingAddressLine2) parts.push(customerData.billingAddressLine2);
        const cityStatePostal = [customerData.billingCity, customerData.billingState, customerData.billingPostalCode]
          .filter(Boolean)
          .join(', ')
          .trim();
        if (cityStatePostal) parts.push(cityStatePostal);
        if (customerData.billingCountry) parts.push(customerData.billingCountry);
        return parts.filter(Boolean).join('\n');
      };

      const normalizedPaymentTerms = (() => {
        if (typeof customerData.paymentTerms === 'number') {
          const days = Math.max(0, Math.min(365, customerData.paymentTerms || 0));
          return `Net ${days}`;
        }
        if (typeof customerData.paymentTerms === 'string') {
          return customerData.paymentTerms.startsWith('Net')
            ? customerData.paymentTerms
            : `Net ${customerData.paymentTerms}`;
        }
        return 'Net 30';
      })();

      const payload = {
        // Primary fields used by backend
        name: (customerData.companyName || customerData.contactPerson || '').trim(),
        email: (customerData.email || '').trim(),
        address: buildAddress() || undefined,
        paymentTerms: normalizedPaymentTerms,
        phone: customerData.phone || null,
        website: customerData.website || null,
        taxNumber: customerData.taxNumber || null,
        notes: customerData.notes || null,
        // Include raw fields for server-side normalization safety
        companyName: customerData.companyName || undefined,
        contactPerson: customerData.contactPerson || undefined
      };
      
      const response = await customerService.createCustomer(payload);
      
      if (response.success) {
        dispatch({ type: ADD_CUSTOMER, payload: response.data });
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create customer');
      }
    } catch (error) {
      dispatch({ type: SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Update customer
  const updateCustomer = async (id, customerData) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });

      // Transform frontend form data into backend's expected shape
      const buildAddress = () => {
        const parts = [];
        if (customerData.billingAddressLine1) parts.push(customerData.billingAddressLine1);
        if (customerData.billingAddressLine2) parts.push(customerData.billingAddressLine2);
        const cityStatePostal = [customerData.billingCity, customerData.billingState, customerData.billingPostalCode]
          .filter(Boolean)
          .join(', ')
          .trim();
        if (cityStatePostal) parts.push(cityStatePostal);
        if (customerData.billingCountry) parts.push(customerData.billingCountry);
        return parts.filter(Boolean).join('\n');
      };

      const normalizedPaymentTerms = (() => {
        if (typeof customerData.paymentTerms === 'number') {
          const days = Math.max(0, Math.min(365, customerData.paymentTerms || 0));
          return `Net ${days}`;
        }
        if (typeof customerData.paymentTerms === 'string') {
          return customerData.paymentTerms.startsWith('Net')
            ? customerData.paymentTerms
            : `Net ${customerData.paymentTerms}`;
        }
        return 'Net 30';
      })();

      const payload = {
        name: (customerData.companyName || customerData.contactPerson || '').trim(),
        email: (customerData.email || '').trim(),
        address: buildAddress() || undefined,
        paymentTerms: normalizedPaymentTerms,
        phone: customerData.phone || null,
        website: customerData.website || null,
        taxNumber: customerData.taxNumber || null,
        notes: customerData.notes || null
      };

      const response = await customerService.updateCustomer(id, payload);
      
      if (response.success) {
        dispatch({ type: UPDATE_CUSTOMER, payload: response.data });
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update customer');
      }
    } catch (error) {
      dispatch({ type: SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Delete customer
  const deleteCustomer = async (id) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      
      const response = await customerService.deleteCustomer(id);
      
      if (response.success) {
        dispatch({ type: DELETE_CUSTOMER, payload: id });
        return true;
      } else {
        throw new Error(response.message || 'Failed to delete customer');
      }
    } catch (error) {
      dispatch({ type: SET_ERROR, payload: error.message });
      throw error;
    }
  };

  // Set search term
  const setSearch = (searchTerm) => {
    dispatch({ type: SET_SEARCH, payload: searchTerm });
  };

  // Set sort parameters
  const setSort = (sortBy, sortOrder) => {
    dispatch({ type: SET_SORT, payload: { sortBy, sortOrder } });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: SET_ERROR, payload: null });
  };

  // Initial fetch on mount and when search/sort changes
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const value = {
    ...state,
    fetchCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    setSearch,
    setSort,
    clearError
  };

  return (
    <CustomerContext.Provider value={value}>
      {children}
    </CustomerContext.Provider>
  );
};

// Custom hook to use customer context
export const useCustomers = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
};
